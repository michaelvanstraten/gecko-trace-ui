"use client"

import { useState } from "react"
import { Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface TabConfig {
  name: string
  code: string
  language?: string
  highlightLines?: number[]
}

interface CodeBlockProps {
  language: string
  filename: string
  highlightLines?: number[]
  code?: string
  tabs?: TabConfig[]
  className?: string
}

export function CodeBlock({ language, filename, highlightLines = [], code, tabs, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState(0)

  const currentContent = tabs ? tabs[activeTab] : { name: filename, code: code || "", language, highlightLines }

  const copyToClipboard = async () => {
    if (currentContent.code) {
      await navigator.clipboard.writeText(currentContent.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const formatCode = (code: string, highlightLines: number[] = []) => {
    const lines = code.split("\n")
    return lines.map((line, index) => {
      const lineNumber = index + 1
      const isHighlighted = highlightLines.includes(lineNumber)

      return (
        <div key={index} className={cn("flex", isHighlighted && "bg-yellow-500/10 border-l-2 border-l-yellow-500")}>
          <span className="select-none text-muted-foreground text-xs w-8 flex-shrink-0 text-right pr-2 py-0.5">
            {lineNumber}
          </span>
          <span className="flex-1 py-0.5 pr-2 font-mono text-sm whitespace-pre">{line || " "}</span>
        </div>
      )
    })
  }

  return (
    <div className={cn("w-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between bg-muted/50 border border-b-0 rounded-t-lg px-4 py-2">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {currentContent.language || language}
          </Badge>
          <span className="text-sm font-mono text-muted-foreground">{currentContent.name}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={copyToClipboard} className="h-8 w-8 p-0">
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        </Button>
      </div>

      {/* Tabs */}
      {tabs && tabs.length > 1 && (
        <div className="flex border-x bg-muted/30">
          {tabs.map((tab, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={cn(
                "px-3 py-2 text-sm border-r last:border-r-0 transition-colors",
                activeTab === index
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
              )}
            >
              {tab.name}
            </button>
          ))}
        </div>
      )}

      {/* Code Content */}
      <div className="relative border border-t-0 rounded-b-lg bg-muted/20 overflow-x-auto">
        <div className="p-3">{formatCode(currentContent.code, currentContent.highlightLines)}</div>
      </div>
    </div>
  )
}
