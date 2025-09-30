"use client";

import { useMemo } from "react";

import { useIsMobile } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import { SearchableSpanTree } from "./SearchableSpanTree";
import { Trace } from "@/lib/types/traces";
import { useSearchParams } from "@/hooks";

interface TraceViewProps {
  trace: Trace;
}

export function TraceView({ trace }: TraceViewProps) {
  const spans = trace.spans;

  const spansById = useMemo(
    () => new Map(spans.map((span) => [span.span_id, span])),
    [spans],
  );

  const searchParams = useSearchParams();

  const isMobile = useIsMobile();

  return (
    <main className="flex flex-1">
      {isMobile ? (
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline">Open Drawer</Button>
          </DrawerTrigger>
          <DrawerContent>Hi</DrawerContent>
        </Drawer>
      ) : (
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel>
            <SearchableSpanTree spans={spans} />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel>
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Select an item of the right to view details
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      )}
    </main>
  );
}
