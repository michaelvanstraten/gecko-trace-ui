import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { MissingSpan, Span, SpanEvent } from "@/lib/types/traces";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

interface SearchableSpanTreeProps {
  spans: Span[];
}

export function SearchableSpanTree({ spans }: SearchableSpanTreeProps) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="h-full bg-background flex flex-col">
      <div className="relative p-4">
        <Search className="absolute left-7 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search in trace"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>
      <hr />
      <ScrollArea className="overflow-hidden flex-1">
        <SpanTree spans={spans} />
      </ScrollArea>
    </div>
  );
}

interface SpanTreeProps {
  spans: Span[];
}

export function SpanTree({ spans }: SpanTreeProps) {
  const rootSpan = useMemo(() => buildRootSpan(spans), [spans]);

  return <></>;
}

const SCOPE_COLORS = [
  "border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20",
  "border-l-purple-500 bg-purple-50/50 dark:bg-purple-950/20",
  "border-l-green-500 bg-green-50/50 dark:bg-green-950/20",
  "border-l-orange-500 bg-orange-50/50 dark:bg-orange-950/20",
  "border-l-pink-500 bg-pink-50/50 dark:bg-pink-950/20",
  "border-l-teal-500 bg-teal-50/50 dark:bg-teal-900 dark:text-teal-200",
];

function SpanTreeItem({ span }: { span: Span }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [selected, setSelected] = useState(false);

  const hasChildren = span.children && span.children.length > 0;
  const hasEvents = span.events && span.events.length > 0;
  const subItems = [...span.children, ...(span.events || [])].sort(
    (a, b) =>
      a.attributes?.time_unix_nano ||
      a.attributes?.start_unix_nano - b.attributes?.time_unix_nano ||
      b.attributes?.start_unix_nano,
  );

  const scopeColor =
    SCOPE_COLORS[hashString(span.scope.name) % SCOPE_COLORS.length];

  return (
    <div className="h-full">
      <div
        className={`flex items-center gap-2 py-1 px-2 hover:bg-muted/50 cursor-pointer text-sm border-l-4 ${scopeColor} ${selected ? "bg-muted" : ""}`}
      >
        {hasChildren || hasEvents ? (
          <Button
            variant="ghost"
            size="sm"
            className="w-4 h-4 p-0"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
          </Button>
        ) : (
          <div className="w-4"></div>
        )}
        <span className="flex-1 truncate text-foreground">{span.name}</span>
      </div>
      <div style={isExpanded ? {} : { height: "0px", overflowY: "auto" }}>
        {subItems.map((item, i) =>
          item.type == "span" ? (
            <SpanTreeItem key={span.span_id} span={item} />
          ) : (
            <SpanEventItem key={i} event={item} />
          ),
        )}
      </div>
    </div>
  );
}

function SpanEventItem({ event }: { event: SpanEvent }) {
  return <div>{event.name}</div>;
}

const hashString = (str: string) =>
  str.split("").reduce((a, b) => {
    a = (a << 5) - a + b.charCodeAt(0);
    return a & a;
  }, 0);

export function buildRootSpan(spans: Span[]): Span {
  const spansById = new Map<string, Span | MissingSpan>();
  let rootSpanId: string | undefined;

  spans.forEach((span) => {
    const spanId = span.span_id;

    const maybeMissingSelf = spansById.get(spanId); // we might have been missing
    span.children = maybeMissingSelf?.children || [];
    spansById.set(spanId, span);

    if (!span.parent_span_id) {
      rootSpanId = spanId; // yay, we found the root span
      return;
    }

    const parent = spansById.get(span.parent_span_id) || {
      span_id: span.parent_span_id,
      children: [],
      type: "missing",
    };
    parent.children.push(span);
    spansById.set(span.parent_span_id, parent);
  });

  if (!rootSpanId) {
    // We need to construct a missing root span

    const missing_spans = spansById
      .values()
      .filter((span) => span.type == "missing")
      .toArray();

    if (missing_spans.length != 1) {
      throw new Error(
        `Unable to construct span tree: expected exactly one missing root span, but found ${missing_spans.length} missing spans`,
      );
    }

    rootSpanId = missing_spans[0].span_id;
  }

  return spansById.get(rootSpanId) as Span;
}
