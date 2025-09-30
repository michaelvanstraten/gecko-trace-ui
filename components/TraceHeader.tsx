"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { ArrowLeft, AlertTriangle, Activity, Calendar } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import {
  processPingMetadata,
  getChannelColor,
  getOSIcon,
  getFirefoxLogo,
} from "@/lib/ping-metadata";

interface FirefoxTraceHeaderProps {
  traceId: string;
  errorCount: number;
  spanCount: number;
}

export default function TraceHeader({
  traceId,
  errorCount,
  spanCount,
}: FirefoxTraceHeaderProps) {
  const pingData = processPingMetadata(traceId);
  const FirefoxLogo = getFirefoxLogo(pingData.channel);

  return (
    <div className="fixed top-0 left-0 right-0 z-10 bg-background border-b">
      {/* Firefox Brand Bar */}
      <div className="bg-gradient-to-r from-orange-500 via-red-500 to-purple-600 h-1"></div>

      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left Section - Navigation and Title */}
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Traces
              </Link>
            </Button>

            {/* Firefox Logo and Title */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center">
                {FirefoxLogo ? (
                  <FirefoxLogo />
                ) : (
                  <Image
                    src="/placeholder.svg"
                    alt="Firefox Logo"
                    width={32}
                    height={32}
                    className="w-8 h-8"
                  />
                )}
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">
                  Firefox Telemetry
                </h1>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>
                    {pingData.appName} {pingData.version}
                  </span>
                  <span>•</span>
                  <span>
                    {getOSIcon(pingData.os)} {pingData.os} {pingData.osVersion}
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Scope Badge */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                  >
                    dom::localstorage
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-xs">
                    <div className="font-medium">
                      Primary Instrumentation Scope
                    </div>
                    <div>Firefox DOM LocalStorage operations</div>
                    <div className="text-muted-foreground mt-1">
                      Tracking quota management and storage operations
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {/* Right Section - Metadata and Stats */}
          <div className="flex items-center gap-3">
            {/* Release Channel */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge className={getChannelColor(pingData.channel)}>
                    {pingData.channel.toUpperCase()}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-xs">
                    <div className="font-medium">Release Channel</div>
                    <div>Channel: {pingData.channel}</div>
                    <div>Architecture: {pingData.architecture}</div>
                    <div className="text-muted-foreground mt-1">
                      Build: {pingData.buildId}
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Build Info */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="outline" className="gap-1">
                    <Calendar className="h-3 w-3" />
                    {pingData.buildDate.toLocaleDateString()}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-xs">
                    <div className="font-medium">Build Information</div>
                    <div>Build ID: {pingData.buildId}</div>
                    <div>Date: {pingData.buildDate.toLocaleDateString()}</div>
                    <div>Architecture: {pingData.architecture}</div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    variant={errorCount > 0 ? "destructive" : "secondary"}
                    className={
                      errorCount > 0
                        ? "bg-red-600 text-white hover:bg-red-700"
                        : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                    }
                  >
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {errorCount > 0 ? `${errorCount} errors` : "No errors"}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-xs">
                    <div className="font-medium">Error Summary</div>
                    <div>{errorCount} spans with errors</div>
                    {errorCount > 0 && (
                      <div className="text-red-400 mt-1">
                        Most common: NS_ERROR_FILE_NO_DEVICE_SPACE
                      </div>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Span Count */}
            <Badge variant="secondary" className="gap-1">
              <Activity className="h-3 w-3" />
              {spanCount} spans
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
