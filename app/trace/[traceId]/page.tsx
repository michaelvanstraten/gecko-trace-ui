"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { CodeBlock } from "@/components/ui/code-block"
import { Search, ChevronRight, ChevronDown, AlertTriangle, Clock, Globe, Database, Zap } from "lucide-react"
import { useMobile } from "@/hooks/use-mobile"
import { getTraceSpans } from "@/lib/firefox-traces"
import { FirefoxTraceHeader } from "@/components/firefox-trace-header"

interface SpanTreeItemProps {
  span: any
  level: number
  onSelect: (span: any) => void
  selectedId?: string
}

function SpanTreeItem({ span, level, onSelect, selectedId }: SpanTreeItemProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const hasChildren = span.children && span.children.length > 0
  const hasEvents = span.events && span.events.length > 0
  const hasAnyChildren = hasChildren || hasEvents

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-500"
      case "error":
        return "bg-red-500"
      case "warning":
        return "bg-yellow-500"
      default:
        return "bg-blue-500"
    }
  }

  const getScopeColor = (scopeName: string, processId: number) => {
    // Generate consistent colors based on scope and process
    const scopeHash =
      scopeName?.split("").reduce((a, b) => {
        a = (a << 5) - a + b.charCodeAt(0)
        return a & a
      }, 0) || 0

    const processHash = processId || 0
    const combined = Math.abs(scopeHash + processHash)

    const colors = [
      "border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20",
      "border-l-purple-500 bg-purple-50/50 dark:bg-purple-950/20",
      "border-l-green-500 bg-green-50/50 dark:bg-green-950/20",
      "border-l-orange-500 bg-orange-50/50 dark:bg-orange-950/20",
      "border-l-pink-500 bg-pink-50/50 dark:bg-pink-950/20",
      "border-l-teal-500 bg-teal-50/50 dark:bg-teal-900 dark:text-teal-200",
    ]

    return colors[combined % colors.length]
  }

  const getScopeBadgeColor = (scopeName: string) => {
    const hash =
      scopeName?.split("").reduce((a, b) => {
        a = (a << 5) - a + b.charCodeAt(0)
        return a & a
      }, 0) || 0

    const colors = [
      "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
      "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
    ]

    return colors[Math.abs(hash) % colors.length]
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "http.client":
        return <Globe className="w-3 h-3" />
      case "http.server":
        return <Database className="w-3 h-3" />
      case "task":
        return <Zap className="w-3 h-3" />
      default:
        return <Clock className="w-3 h-3" />
    }
  }

  const getEventIcon = (event: any) => {
    const severity = event.attributes?.severity
    if (severity === "ERROR" || event.attributes?.result?.includes("ERROR")) {
      return <AlertTriangle className="w-3 h-3 text-red-500" />
    }
    return <Clock className="w-3 h-3 text-blue-500" />
  }

  const scopeName = span.scope?.name || "unknown"
  const processId = span.resource?.attributes?.gecko_process_id || 0
  const processType = span.resource?.attributes?.gecko_process_type || "unknown"
  const scopeColorClass = getScopeColor(scopeName, processId)
  const scopeBadgeClass = getScopeBadgeColor(scopeName)

  const formatDate = (timestamp: number | string | undefined, format: "time" | "iso" = "time") => {
    if (!timestamp || isNaN(Number(timestamp))) {
      return "Invalid Date"
    }

    try {
      const date = new Date(Number(timestamp) / 1000000)
      if (isNaN(date.getTime())) {
        return "Invalid Date"
      }
      return format === "iso" ? date.toISOString() : date.toLocaleTimeString()
    } catch {
      return "Invalid Date"
    }
  }

  return (
    <TooltipProvider>
      <div>
        <div
          className={`flex items-center gap-2 py-1 px-2 hover:bg-muted/50 cursor-pointer text-sm border-l-4 ${scopeColorClass} ${
            selectedId === span.id ? "bg-muted" : ""
          }`}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => onSelect(span)}
        >
          {hasAnyChildren && (
            <Button
              variant="ghost"
              size="sm"
              className="w-4 h-4 p-0"
              onClick={(e) => {
                e.stopPropagation()
                setIsExpanded(!isExpanded)
              }}
            >
              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </Button>
          )}
          {!hasAnyChildren && <div className="w-4" />}

          <div className={`w-2 h-2 rounded-full ${getStatusColor(span.status)}`} />
          {getTypeIcon(span.type)}

          <span className="flex-1 truncate text-foreground">{span.name}</span>

          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline" className={`text-xs px-1 py-0 ${scopeBadgeClass}`}>
                  {scopeName.split("::").pop()}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-xs">
                  <div className="font-medium">Instrumentation Scope</div>
                  <div>{scopeName}</div>
                  <div className="text-muted-foreground mt-1">
                    SDK: {span.resource?.attributes?.telemetry_sdk_name} (
                    {span.resource?.attributes?.telemetry_sdk_version})
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant="outline"
                  className="text-xs px-1 py-0 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                >
                  P{processId}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-xs">
                  <div className="font-medium">Process Information</div>
                  <div>ID: {processId}</div>
                  <div>Type: {processType}</div>
                  <div>Service: {span.resource?.attributes?.service_name}</div>
                </div>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="text-xs">
                  {span.duration}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-xs">
                  <div className="font-medium">Timing Details</div>
                  <div>Duration: {span.duration}</div>
                  <div>Start: {formatDate(span.start_time, "time")}</div>
                  <div>End: {formatDate(span.end_time, "time")}</div>
                </div>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {hasAnyChildren && isExpanded && (
          <div>
            {hasEvents &&
              span.events.map((event: any, index: number) => {
                const eventId = `${span.id}-event-${index}`
                const isEventSelected = selectedId === eventId
                const eventItem = {
                  ...event,
                  id: eventId,
                  type: "event",
                  parentSpan: span,
                  isEvent: true,
                }

                return (
                  <div
                    key={eventId}
                    className={`flex items-center gap-2 py-1 px-2 hover:bg-muted/50 cursor-pointer text-sm border-l-4 border-l-orange-300 bg-orange-50/30 dark:bg-orange-950/10 ${
                      isEventSelected ? "bg-muted" : ""
                    }`}
                    style={{ paddingLeft: `${(level + 1) * 16 + 8}px` }}
                    onClick={() => onSelect(eventItem)}
                  >
                    <div className="w-4" />
                    <div className="w-2 h-2 rounded-full bg-orange-500" />
                    {getEventIcon(event)}
                    <span className="flex-1 truncate text-foreground italic">{event.name}</span>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge
                          variant="outline"
                          className="text-xs bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
                        >
                          Event
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className="text-xs">
                          <div className="font-medium">Event Details</div>
                          <div>Name: {event.name}</div>
                          <div>Time: {formatDate(event.time_unix_nano, "time")}</div>
                          {event.attributes?.severity && <div>Severity: {event.attributes.severity}</div>}
                          {event.attributes?.source_file && (
                            <div>
                              Source: {event.attributes.source_file}:{event.attributes.source_line}
                            </div>
                          )}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                )
              })}

            {hasChildren &&
              span.children.map((child: any) => (
                <SpanTreeItem
                  key={child.id}
                  span={child}
                  level={level + 1}
                  onSelect={onSelect}
                  selectedId={selectedId}
                />
              ))}
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}

function SpanDetails({ span }: { span: any }) {
  const formatDate = (timestamp: number | string | undefined, format: "time" | "iso" = "iso") => {
    if (!timestamp || isNaN(Number(timestamp))) {
      return "Invalid Date"
    }

    try {
      const date = new Date(Number(timestamp) / 1000000)
      if (isNaN(date.getTime())) {
        return "Invalid Date"
      }
      return format === "iso" ? date.toISOString() : date.toLocaleTimeString()
    } catch {
      return "Invalid Date"
    }
  }

  if (!span) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">Select a span to view details</div>
    )
  }

  if (span.isEvent) {
    const sourceFile = span.attributes?.source_file
    const sourceLine = span.attributes?.source_line

    const instrumentationCodeTabs = sourceFile
      ? [
          {
            name: sourceFile.split("/").pop() || "source.cpp",
            language: "cpp",
            code: `// Firefox LocalStorage Implementation - ${sourceFile}
// Line ${sourceLine} - Instrumentation Site

nsresult LSSnapshot::UpdateUsage(const nsAString& aKey, 
                                const nsAString& aValue) {
  AssertIsOnOwningThread();
  
  // Calculate new usage
  int64_t delta = GetItemSize(aKey, aValue) - GetCurrentItemSize(aKey);
  
  // Check if we have enough quota
  if (mUsage + delta > mQuota) {
    // >>> INSTRUMENTATION POINT: Line ${sourceLine} <<<
    LogEvent("dom.quota.try", {
      {"source_file", "${sourceFile}"},
      {"source_line", ${sourceLine}},
      {"result", "NS_ERROR_FILE_NO_DEVICE_SPACE"},
      {"severity", "ERROR"}
    });
    return NS_ERROR_FILE_NO_DEVICE_SPACE;
  }
  
  mUsage += delta;
  return NS_OK;
}`,
            highlightLines: [sourceLine ? [12, 13, 14, 15, 16, 17, 18] : []],
          },
          {
            name: "event.json",
            language: "json",
            code: JSON.stringify(
              {
                name: span.name,
                timestamp: span.time_unix_nano,
                attributes: span.attributes,
                instrumentation_site: {
                  file: sourceFile,
                  line: sourceLine,
                },
              },
              null,
              2,
            ),
          },
        ]
      : []

    return (
      <ScrollArea className="h-full">
        <div className="p-4 space-y-4">
          <div>
            <h3 className="text-lg font-semibold mb-2 text-foreground">Event Details</h3>
            <div className="space-y-2 text-sm">
              <div className="grid grid-cols-3 gap-2">
                <span className="text-muted-foreground">Event Name:</span>
                <span className="col-span-2 text-foreground">{span.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-muted-foreground">Timestamp:</span>
                <span className="col-span-2 font-mono text-foreground">{formatDate(span.time_unix_nano, "iso")}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-muted-foreground">Parent Span:</span>
                <span className="col-span-2 text-foreground">{span.parentSpan.name}</span>
              </div>
            </div>
          </div>

          {span.attributes && (
            <div>
              <h4 className="font-medium mb-2 text-foreground">Event Attributes</h4>
              <div className="space-y-2 text-sm">
                {Object.entries(span.attributes).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">{key}:</span>
                    <span
                      className={`col-span-2 ${key === "result" && String(value).includes("ERROR") ? "text-red-600 font-medium" : "text-foreground"}`}
                    >
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {span.attributes?.severity === "ERROR" && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <h4 className="font-medium text-red-800 dark:text-red-200">Error Details</h4>
              </div>
              <div className="text-sm space-y-1">
                <div className="font-mono text-red-700 dark:text-red-300">{span.attributes.result}</div>
                <div className="text-xs text-red-500">
                  {span.attributes.source_file}:{span.attributes.source_line}
                </div>
              </div>
            </div>
          )}

          {sourceFile && (
            <div>
              <h4 className="font-medium mb-3 text-foreground">Instrumentation Site</h4>
              <div className="mb-2 text-sm text-muted-foreground">
                Source:{" "}
                <span className="font-mono text-foreground">
                  {sourceFile}:{sourceLine}
                </span>
              </div>
              <CodeBlock
                language="cpp"
                filename={sourceFile.split("/").pop() || "source.cpp"}
                tabs={instrumentationCodeTabs}
              />
            </div>
          )}
        </div>
      </ScrollArea>
    )
  }

  const firefoxCodeTabs = [
    {
      name: "LSSnapshot.cpp",
      language: "cpp",
      code: `// Firefox LocalStorage Implementation
nsresult LSSnapshot::SetItem(const nsAString& aKey, 
                            const nsAString& aValue,
                            LSNotifyInfo& aNotifyInfo) {
  AssertIsOnOwningThread();
  
  if (mLoadState != LoadState::AllDataReceived) {
    return NS_ERROR_NOT_AVAILABLE;
  }
  
  // Check quota before setting item
  nsresult rv = UpdateUsage(aKey, aValue);
  if (NS_FAILED(rv)) {
    return rv; // NS_ERROR_FILE_NO_DEVICE_SPACE
  }
  
  return NS_OK;
}`,
      highlightLines: [12, 13, 14],
    },
    {
      name: "telemetry.json",
      language: "json",
      code: `{
  "trace_id": "${span.trace_id}",
  "span_id": "${span.id}",
  "name": "${span.name}",
  "start_time": ${span.start_time},
  "end_time": ${span.end_time},
  "duration_ms": ${Number.parseFloat(span.duration)},
  "events": ${JSON.stringify(span.events, null, 2)}
}`,
    },
  ]

  const hasErrors = span.events?.some(
    (event: any) => event.attributes?.severity === "ERROR" || event.attributes?.result?.includes("ERROR"),
  )

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2 text-foreground">Span Details</h3>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Span ID:</span>
              <span className="col-span-2 font-mono text-foreground">{span.id}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Trace ID:</span>
              <span className="col-span-2 font-mono text-foreground">{span.trace_id}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Name:</span>
              <span className="col-span-2 text-foreground">{span.name}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Duration:</span>
              <span className="col-span-2 text-foreground">{span.duration}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Status:</span>
              <span className="col-span-2">
                <Badge
                  variant={hasErrors ? "secondary" : "secondary"}
                  className={hasErrors ? "bg-red-600 text-white" : ""}
                >
                  {hasErrors ? "ERROR" : "SUCCESS"}
                </Badge>
              </span>
            </div>
          </div>
        </div>

        {hasErrors && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <h4 className="font-medium text-red-800 dark:text-red-200">Error Events</h4>
            </div>
            {span.events?.map((event: any, index: number) => (
              <div key={index} className="text-sm space-y-1">
                <div className="font-mono text-red-700 dark:text-red-300">{event.name}</div>
                <div className="text-red-600 dark:text-red-400">{event.attributes?.result}</div>
                <div className="text-xs text-red-500">
                  {event.attributes?.source_file}:{event.attributes?.source_line}
                </div>
              </div>
            ))}
          </div>
        )}

        <div>
          <h4 className="font-medium mb-3 text-foreground">Code</h4>
          <CodeBlock language="cpp" filename="LSSnapshot.cpp" tabs={firefoxCodeTabs} />
        </div>

        <div>
          <h4 className="font-medium mb-2 text-foreground">Process Information</h4>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Process ID:</span>
              <span className="col-span-2 text-foreground">{span.resource?.attributes?.gecko_process_id}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Process Type:</span>
              <span className="col-span-2 text-foreground">{span.resource?.attributes?.gecko_process_type}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Service:</span>
              <span className="col-span-2 text-foreground">{span.resource?.attributes?.service_name}</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium mb-2 text-foreground">Scope</h4>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Name:</span>
              <span className="col-span-2 text-foreground">{span.scope?.name}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">SDK:</span>
              <span className="col-span-2 text-foreground">{span.resource?.attributes?.telemetry_sdk_name}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Version:</span>
              <span className="col-span-2 text-foreground">{span.resource?.attributes?.telemetry_sdk_version}</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium mb-2 text-foreground">Timing</h4>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">Start:</span>
              <span className="col-span-2 font-mono text-foreground">{formatDate(span.start_time, "iso")}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-muted-foreground">End:</span>
              <span className="col-span-2 font-mono text-foreground">{formatDate(span.end_time, "iso")}</span>
            </div>
          </div>
        </div>
      </div>
    </ScrollArea>
  )
}

export default function TraceViewPage({ params }: { params: { traceId: string } }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selectedSpan, setSelectedSpan] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [traceData, setTraceData] = useState<any[]>([])
  const isMobile = useMobile()

  const selectedSpanId = searchParams.get("span")

  useEffect(() => {
    const rootSpan = getTraceSpans(params.traceId)
    if (rootSpan) {
      const transformedData = [
        {
          id: params.traceId,
          name: `Trace - ${params.traceId.substring(0, 8)}...`,
          rootSpan: {
            ...rootSpan,
            id: rootSpan.span_id,
            duration: `${((rootSpan.end_time_unix_nano - rootSpan.start_time_unix_nano) / 1000000).toFixed(2)}ms`,
            start_time: rootSpan.start_time_unix_nano,
            end_time: rootSpan.end_time_unix_nano,
            status: rootSpan.status?.code === 2 ? "error" : "success",
            type: rootSpan.scope?.name?.includes("http") ? "http.client" : "task",
          },
        },
      ]
      setTraceData(transformedData)
    }
  }, [params.traceId])

  const findSpanById = (traces: any[], id: string): any => {
    // Check if it's an event ID (format: spanId-event-index)
    if (id.includes("-event-")) {
      const parts = id.split("-event-")
      const spanId = parts[0]
      const eventIndex = parts[1]

      const span = findActualSpanById(traces, spanId)

      if (span && span.events && span.events[Number.parseInt(eventIndex)]) {
        const event = span.events[Number.parseInt(eventIndex)]
        return {
          ...event,
          id: id,
          type: "event",
          parentSpan: span,
          isEvent: true,
        }
      }
    }

    // Regular span lookup
    const span = findActualSpanById(traces, id)
    return span
  }

  const findActualSpanById = (traces: any[], id: string): any => {
    for (const trace of traces) {
      if (trace.rootSpan) {
        const found = findSpanInTree(trace.rootSpan, id)
        if (found) return found
      }
    }
    return null
  }

  const findSpanInTree = (span: any, id: string): any => {
    if (span.id === id) return span
    if (span.children) {
      for (const child of span.children) {
        const found = findSpanInTree(child, id)
        if (found) return found
      }
    }
    return null
  }

  const findSpanInChildren = (spans: any[], id: string): any => {
    for (const span of spans) {
      if (span.id === id) return span
      if (span.children) {
        const found = findSpanInChildren(span.children, id)
        if (found) return found
      }
    }
    return null
  }

  const SpanDetailsContent = () => <SpanDetails span={selectedSpan} />

  const countSpansInTree = (span: any): number => {
    let count = 1 // Count the current span
    if (span.children) {
      for (const child of span.children) {
        count += countSpansInTree(child)
      }
    }
    return count
  }

  const countErrorSpansInTree = (span: any): number => {
    let count = 0
    if (span.status === "error") count = 1
    if (span.children) {
      for (const child of span.children) {
        count += countErrorSpansInTree(child)
      }
    }
    return count
  }

  const totalSpans = traceData.reduce((acc, trace) => {
    return acc + (trace.rootSpan ? countSpansInTree(trace.rootSpan) : 0)
  }, 0)

  const errorSpans = traceData.reduce((acc, trace) => {
    return acc + (trace.rootSpan ? countErrorSpansInTree(trace.rootSpan) : 0)
  }, 0)

  useEffect(() => {
    if (selectedSpanId) {
      const span = findSpanById(traceData, selectedSpanId)
      setSelectedSpan(span)
      if (isMobile && span) {
        setIsDrawerOpen(true)
      }
    } else {
      setSelectedSpan(null)
      if (isMobile) {
        setIsDrawerOpen(false)
      }
    }
  }, [selectedSpanId, isMobile, traceData])

  const handleSpanSelect = (span: any) => {
    const search_params = new URLSearchParams(searchParams.toString())
    search_params.set("span", span.id)
    router.push(`/trace/${params.traceId}?${search_params.toString()}`)
  }

  const handleDrawerClose = (open: boolean) => {
    setIsDrawerOpen(open)
    if (!open) {
      const params = new URLSearchParams(searchParams.toString())
      params.delete("span")
      router.push(`/trace/${params.traceId}?${params.toString()}`)
    }
  }

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-background">
        {/* Firefox Trace Header */}
        <FirefoxTraceHeader
          traceId={params.traceId}
          errorCount={errorSpans}
          spanCount={totalSpans}
          traceCount={traceData.length}
        />

        {/* Main Content */}
        <div className="flex flex-1 pt-20">
          {!isMobile ? (
            <ResizablePanelGroup direction="horizontal" className="h-full">
              {/* Left Panel - Trace Tree */}
              <ResizablePanel defaultSize={65} minSize={30}>
                <div className="h-full bg-background flex flex-col">
                  <div className="p-4 border-b">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        placeholder="Search in trace"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <ScrollArea className="flex-1">
                    <div className="p-2">
                      {traceData.map((trace) => (
                        <div key={trace.id} className="mb-4">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                            <span className="text-foreground">{trace.name}</span>
                          </div>
                          {trace.rootSpan && (
                            <SpanTreeItem
                              key={trace.rootSpan.id}
                              span={trace.rootSpan}
                              level={0}
                              onSelect={handleSpanSelect}
                              selectedId={selectedSpan?.id}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </ResizablePanel>

              <ResizableHandle withHandle />

              {/* Right Panel - Details */}
              <ResizablePanel defaultSize={35} minSize={25}>
                <div className="h-full flex flex-col">
                  <div className="p-4 border-b">
                    <h2 className="font-semibold text-foreground">Span Details</h2>
                  </div>
                  <SpanDetailsContent />
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          ) : (
            // Mobile layout
            <>
              <div className="w-full border-r bg-background">
                <div className="p-4 border-b">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search in trace"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <ScrollArea className="flex-1">
                  <div className="p-2">
                    {traceData.map((trace) => (
                      <div key={trace.id} className="mb-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <div className="w-2 h-2 rounded-full bg-blue-500" />
                          <span className="text-foreground">{trace.name}</span>
                        </div>
                        {trace.rootSpan && (
                          <SpanTreeItem
                            key={trace.rootSpan.id}
                            span={trace.rootSpan}
                            level={0}
                            onSelect={handleSpanSelect}
                            selectedId={selectedSpan?.id}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {/* Mobile Drawer */}
              <Drawer open={isDrawerOpen} onOpenChange={handleDrawerClose}>
                <DrawerContent>
                  <DrawerHeader>
                    <DrawerTitle>Span Details</DrawerTitle>
                  </DrawerHeader>
                  <div className="px-4 pb-4 overflow-hidden" style={{ height: "calc(100% - 60px)" }}>
                    <SpanDetailsContent />
                  </div>
                </DrawerContent>
              </Drawer>
            </>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
