import { TraceView } from "@/components/TraceView";
import sampleMetric from "@/sampleData/traces-metric.json";
import { transformGleanMetric } from "@/lib/transforms";
import { TraceProvider } from "@/components/TraceContext";

interface Props {
  params: Promise<{ traceId: string }>;
}

export default async function TraceViewPage({ params }: Props) {
  const { traceId } = await params;

  const trace = await fetchTrace(traceId);

  return (
    <div className="flex h-screen bg-background">
      <TraceProvider value={trace}>
        <TraceView trace={trace} />
      </TraceProvider>
    </div>
  );
}

// mock for now
async function fetchTrace(traceId: string) {
  const traces = transformGleanMetric(sampleMetric);
  return traces.find((trace) => trace.id == traceId)!;
}
