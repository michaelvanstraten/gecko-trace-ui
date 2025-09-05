import firefoxTracesRaw from "../data/firefox-traces.json"

export interface FirefoxEvent {
  name: string
  time_unix_nano: number
  attributes?: Record<string, any>
  type: "event"
}

export interface FirefoxSpan {
  trace_id: string
  span_id: string
  id: string
  parent_span_id?: string
  name: string
  start_time_unix_nano: number
  end_time_unix_nano: number
  attributes?: Record<string, any>
  status?: { code: number; message?: string }
  events?: FirefoxEvent[]
  children: FirefoxSpan[]
  resource?: {
    attributes: {
      gecko_process_id: number
      gecko_process_type: string
      service_name: string
      telemetry_sdk_name: string
      telemetry_sdk_version: string
    }
  }
  scope?: {
    name: string
  }
  type: "span"
}

export interface FirefoxTrace {
  id: string
  name: string
  duration: string
  spanCount: number
  errorCount: number
  processInfo: string
  scope: string
  timestamp: string
  rootSpan: FirefoxSpan
}

function buildSpanTree(spans: any[]): FirefoxSpan {
  // Create a map for quick lookup and initialize spans with children
  const spanMap = new Map<string, FirefoxSpan>()

  spans.forEach((span) => {
    const firefoxSpan: FirefoxSpan = {
      ...span,
      id: span.span_id,
      children: [],
      type: "span" as const,
      events:
        span.events
          ?.map((event: any) => ({
            ...event,
            type: "event" as const,
          }))
          .sort((a: FirefoxEvent, b: FirefoxEvent) => a.time_unix_nano - b.time_unix_nano) || [],
    }
    spanMap.set(span.span_id, firefoxSpan)
  })

  const rootSpans: FirefoxSpan[] = []

  // Second pass: build parent-child relationships
  spans.forEach((span) => {
    const firefoxSpan = spanMap.get(span.span_id)!

    if (span.parent_span_id && spanMap.has(span.parent_span_id)) {
      // This is a child span
      const parent = spanMap.get(span.parent_span_id)!
      parent.children.push(firefoxSpan)
    } else {
      // This is a root span
      rootSpans.push(firefoxSpan)
    }
  })

  function sortSpanTree(spans: FirefoxSpan[]): void {
    spans.sort((a, b) => a.start_time_unix_nano - b.start_time_unix_nano)
    spans.forEach((span) => {
      if (span.children.length > 0) {
        sortSpanTree(span.children)
      }
      // Ensure events within each span are sorted by time
      if (span.events && span.events.length > 0) {
        span.events.sort((a, b) => a.time_unix_nano - b.time_unix_nano)
      }
    })
  }

  sortSpanTree(rootSpans)

  if (rootSpans.length === 0) {
    throw new Error("No root spans found in trace")
  } else if (rootSpans.length === 1) {
    return rootSpans[0]
  } else {
    // Create artificial root span to contain multiple roots
    const startTime = Math.min(...rootSpans.map((s) => s.start_time_unix_nano))
    const endTime = Math.max(...rootSpans.map((s) => s.end_time_unix_nano))
    const firstSpan = rootSpans[0]

    return {
      trace_id: firstSpan.trace_id,
      span_id: `root-${firstSpan.trace_id}`,
      id: `root-${firstSpan.trace_id}`,
      name: "Trace Root",
      start_time_unix_nano: startTime,
      end_time_unix_nano: endTime,
      children: rootSpans,
      events: [],
      type: "span" as const,
      resource: firstSpan.resource,
      scope: firstSpan.scope,
    }
  }
}

export function getSpanTimeline(span: FirefoxSpan): Array<FirefoxSpan | FirefoxEvent> {
  const timeline: Array<FirefoxSpan | FirefoxEvent> = []

  // Collect all direct children and events
  const children = span.children || []
  const events = span.events || []

  // Combine and sort by timestamp
  const allItems: Array<FirefoxSpan | FirefoxEvent> = [
    ...children.map((child) => ({ ...child, type: "span" as const })),
    ...events.map((event) => ({ ...event, type: "event" as const })),
  ]

  // Sort by timestamp - spans use start_time, events use time_unix_nano
  allItems.sort((a, b) => {
    const timeA = a.type === "span" ? a.start_time_unix_nano : a.time_unix_nano
    const timeB = b.type === "span" ? b.start_time_unix_nano : b.time_unix_nano
    return timeA - timeB
  })

  return allItems
}

export function flattenSpanTree(spans: FirefoxSpan[], depth = 0): Array<FirefoxSpan & { depth: number }> {
  const flattened: Array<FirefoxSpan & { depth: number }> = []

  spans.forEach((span) => {
    flattened.push({ ...span, depth })
    if (span.children && span.children.length > 0) {
      flattened.push(...flattenSpanTree(span.children, depth + 1))
    }
  })

  return flattened
}

export function transformFirefoxTraces(): FirefoxTrace[] {
  const allSpans = firefoxTracesRaw.resource_spans.flatMap((resourceSpan) =>
    resourceSpan.scope_spans.flatMap((scopeSpan) =>
      scopeSpan.spans.map((span) => ({
        ...span,
        resource: resourceSpan.resource,
        scope: scopeSpan.scope,
      })),
    ),
  )

  const validSpans = allSpans.filter((span) => span.trace_id && typeof span.trace_id === "string")

  const spansByTrace = validSpans.reduce(
    (acc, span) => {
      if (!acc[span.trace_id]) {
        acc[span.trace_id] = []
      }
      acc[span.trace_id].push(span)
      return acc
    },
    {} as Record<string, FirefoxSpan[]>,
  )

  const traces = Object.entries(spansByTrace)
    .map(([traceId, spans]) => {
      if (!traceId || traceId === "undefined") {
        console.error("[v0] Invalid trace ID found:", traceId)
        return null
      }

      const rootSpan = buildSpanTree(spans)

      const startTime = Math.min(...spans.map((s) => s.start_time_unix_nano))
      const endTime = Math.max(...spans.map((s) => s.end_time_unix_nano))
      const duration = (endTime - startTime) / 1000000

      const errorCount = spans.reduce((count, span) => {
        const spanErrors = span.events?.filter((event) => event.attributes?.severity === "ERROR").length || 0
        const statusErrors = span.status?.code === 2 ? 1 : 0
        return count + spanErrors + statusErrors
      }, 0)

      const firstSpan = spans[0]
      const trace = {
        id: traceId,
        name: `Firefox DOM Quota Operations`,
        duration: `${duration.toFixed(2)}ms`,
        spanCount: spans.length,
        errorCount,
        processInfo: `Process ${firstSpan.resource?.attributes.gecko_process_id} (${firstSpan.resource?.attributes.gecko_process_type})`,
        scope: firstSpan.scope?.name || "unknown",
        timestamp: new Date(startTime / 1000000).toLocaleString(),
        rootSpan,
      }

      return trace
    })
    .filter(Boolean) as FirefoxTrace[]

  return traces
}

export function getTraceSpans(traceId: string): FirefoxSpan {
  const allSpans = firefoxTracesRaw.resource_spans.flatMap((resourceSpan) =>
    resourceSpan.scope_spans.flatMap((scopeSpan) =>
      scopeSpan.spans.map((span) => ({
        ...span,
        resource: resourceSpan.resource,
        scope: scopeSpan.scope,
      })),
    ),
  )

  const filteredSpans = allSpans.filter((span) => span.trace_id && span.trace_id === traceId)

  return buildSpanTree(filteredSpans)
}
