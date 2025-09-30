import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, AlertTriangle, Activity, Cpu } from "lucide-react";

// const firefoxTraces = transformFirefoxTraces();

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Firefox Telemetry Traces</h1>
          <p className="text-muted-foreground">
            Select a trace to view detailed span information and debugging data
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* {[].map((trace) => ( */}
          {/*   <Card key={trace.id} className="hover:shadow-md transition-shadow"> */}
          {/*     <CardHeader className="pb-3"> */}
          {/*       <div className="flex items-start justify-between"> */}
          {/*         <div className="space-y-1"> */}
          {/*           <CardTitle className="text-lg">{trace.name}</CardTitle> */}
          {/*           <CardDescription className="text-sm"> */}
          {/*             {trace.scope} */}
          {/*           </CardDescription> */}
          {/*         </div> */}
          {/*         <Badge */}
          {/*           variant={trace.errorCount > 0 ? "destructive" : "secondary"} */}
          {/*           className={ */}
          {/*             trace.errorCount > 0 ? "bg-red-600 text-white" : "" */}
          {/*           } */}
          {/*         > */}
          {/*           {trace.errorCount > 0 */}
          {/*             ? `${trace.errorCount} errors` */}
          {/*             : "No errors"} */}
          {/*         </Badge> */}
          {/*       </div> */}
          {/*     </CardHeader> */}
          {/*     <CardContent className="space-y-4"> */}
          {/*       <div className="grid grid-cols-2 gap-4 text-sm"> */}
          {/*         <div className="flex items-center gap-2"> */}
          {/*           <Clock className="h-4 w-4 text-muted-foreground" /> */}
          {/*           <span>{trace.duration}</span> */}
          {/*         </div> */}
          {/*         <div className="flex items-center gap-2"> */}
          {/*           <Activity className="h-4 w-4 text-muted-foreground" /> */}
          {/*           <span>{trace.spanCount} spans</span> */}
          {/*         </div> */}
          {/*         <div className="flex items-center gap-2"> */}
          {/*           <Cpu className="h-4 w-4 text-muted-foreground" /> */}
          {/*           <span className="text-xs">{trace.processInfo}</span> */}
          {/*         </div> */}
          {/*         {trace.errorCount > 0 && ( */}
          {/*           <div className="flex items-center gap-2"> */}
          {/*             <AlertTriangle className="h-4 w-4 text-destructive" /> */}
          {/*             <span className="text-xs text-destructive"> */}
          {/*               {trace.errorCount} error */}
          {/*               {trace.errorCount !== 1 ? "s" : ""} */}
          {/*             </span> */}
          {/*           </div> */}
          {/*         )} */}
          {/*       </div> */}
          {/**/}
          {/*       <div className="text-xs text-muted-foreground"> */}
          {/*         <div>Trace ID: {trace.id.substring(0, 16)}...</div> */}
          {/*         <div>Timestamp: {trace.timestamp}</div> */}
          {/*       </div> */}
          {/**/}
          {/*       <Button asChild className="w-full"> */}
          {/*         <Link href={`/trace/${trace.id}`}>View Trace Details</Link> */}
          {/*       </Button> */}
          {/*     </CardContent> */}
          {/*   </Card> */}
          {/* ))} */}
        </div>

        {/* {firefoxTraces.length === 0 && ( */}
        {/*   <Card> */}
        {/*     <CardContent className="flex flex-col items-center justify-center py-12"> */}
        {/*       <Activity className="h-12 w-12 text-muted-foreground mb-4" /> */}
        {/*       <h3 className="text-lg font-semibold mb-2"> */}
        {/*         No traces available */}
        {/*       </h3> */}
        {/*       <p className="text-muted-foreground text-center"> */}
        {/*         Firefox telemetry traces will appear here when available. */}
        {/*       </p> */}
        {/*     </CardContent> */}
        {/*   </Card> */}
        {/* )} */}
      </div>
    </div>
  );
}
