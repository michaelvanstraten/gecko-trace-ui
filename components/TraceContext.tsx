"use client";

import { Trace } from "@/lib/types/traces";
import { createContext, ReactNode } from "react";

export const TraceContext = createContext<Trace | null>(null);

export const TraceProvider = ({
  value,
  children,
}: {
  value: Trace;
  children: ReactNode;
}) => <TraceContext.Provider value={value}>{children}</TraceContext.Provider>;
