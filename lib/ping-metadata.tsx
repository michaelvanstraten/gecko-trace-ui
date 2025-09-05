import type React from "react"

export interface PingMetadata {
  normalized_app_name: string
  normalized_channel: string
  normalized_os: string
  normalized_os_version: string
  architecture: string
  app_build: string
}

export interface ProcessedPingData {
  appName: string
  channel: string
  os: string
  osVersion: string
  architecture: string
  buildId: string
  buildDate: Date
  version: string
  logo: React.ComponentType
}

// Sample ping metadata from the provided data
const samplePingData: PingMetadata[] = [
  {
    normalized_app_name: "Firefox",
    normalized_channel: "release",
    normalized_os: "Windows",
    normalized_os_version: "10.0",
    architecture: "x86_64",
    app_build: "20250827004350",
  },
  {
    normalized_app_name: "Firefox",
    normalized_channel: "release",
    normalized_os: "Linux",
    normalized_os_version: "5.15",
    architecture: "x86_64",
    app_build: "20250827004350",
  },
  {
    normalized_app_name: "Firefox",
    normalized_channel: "esr",
    normalized_os: "Linux",
    normalized_os_version: "4.4",
    architecture: "x86_64",
    app_build: "20240801134912",
  },
]

export const FirefoxLogos = {
  release: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="url(#firefox-gradient)" />
      <path d="M8 10c0-2 2-4 4-4s4 2 4 4-2 4-4 4-4-2-4-4z" fill="white" />
      <path d="M10 8c0-1 1-2 2-2s2 1 2 2-1 2-2 2-2-1-2-2z" fill="#FF6611" />
      <defs>
        <linearGradient id="firefox-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF6611" />
          <stop offset="100%" stopColor="#FF9500" />
        </linearGradient>
      </defs>
    </svg>
  ),
  beta: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="url(#firefox-beta-gradient)" />
      <path d="M8 10c0-2 2-4 4-4s4 2 4 4-2 4-4 4-4-2-4-4z" fill="white" />
      <path d="M10 8c0-1 1-2 2-2s2 1 2 2-1 2-2 2-2-1-2-2z" fill="#0060DF" />
      <defs>
        <linearGradient id="firefox-beta-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0060DF" />
          <stop offset="100%" stopColor="#0080FF" />
        </linearGradient>
      </defs>
    </svg>
  ),
  nightly: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="url(#firefox-nightly-gradient)" />
      <path d="M8 10c0-2 2-4 4-4s4 2 4 4-2 4-4 4-4-2-4-4z" fill="white" />
      <path d="M10 8c0-1 1-2 2-2s2 1 2 2-1 2-2 2-2-1-2-2z" fill="#592ACB" />
      <defs>
        <linearGradient id="firefox-nightly-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#592ACB" />
          <stop offset="100%" stopColor="#9059FF" />
        </linearGradient>
      </defs>
    </svg>
  ),
  esr: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="url(#firefox-esr-gradient)" />
      <path d="M8 10c0-2 2-4 4-4s4 2 4 4-2 4-4 4-4-2-4-4z" fill="white" />
      <path d="M10 8c0-1 1-2 2-2s2 1 2 2-1 2-2 2-2-1-2-2z" fill="#FF6611" />
      <rect x="14" y="6" width="6" height="2" rx="1" fill="#FFA436" />
      <text x="17" y="7.5" fontSize="1.5" fill="white" textAnchor="middle">
        ESR
      </text>
      <defs>
        <linearGradient id="firefox-esr-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF6611" />
          <stop offset="100%" stopColor="#FFA436" />
        </linearGradient>
      </defs>
    </svg>
  ),
  developer: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="url(#firefox-dev-gradient)" />
      <path d="M8 10c0-2 2-4 4-4s4 2 4 4-2 4-4 4-4-2-4-4z" fill="white" />
      <path d="M10 8c0-1 1-2 2-2s2 1 2 2-1 2-2 2-2-1-2-2z" fill="#00D9FF" />
      <defs>
        <linearGradient id="firefox-dev-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00D9FF" />
          <stop offset="100%" stopColor="#0060DF" />
        </linearGradient>
      </defs>
    </svg>
  ),
}

export function processPingMetadata(traceId: string): ProcessedPingData {
  // For demo purposes, select ping data based on trace ID
  const pingIndex = Math.abs(traceId.split("").reduce((a, b) => a + b.charCodeAt(0), 0)) % samplePingData.length
  const ping = samplePingData[pingIndex]

  // Parse build ID to extract date and version info
  const buildId = ping.app_build
  const buildYear = Number.parseInt(buildId.substring(0, 4))
  const buildMonth = Number.parseInt(buildId.substring(4, 6)) - 1 // JS months are 0-indexed
  const buildDay = Number.parseInt(buildId.substring(6, 8))
  const buildDate = new Date(buildYear, buildMonth, buildDay)

  // Estimate Firefox version based on build date (rough approximation)
  const version = estimateFirefoxVersion(buildDate, ping.normalized_channel)

  // Get appropriate Firefox logo based on channel
  const logo = getFirefoxLogo(ping.normalized_channel)

  return {
    appName: ping.normalized_app_name,
    channel: ping.normalized_channel,
    os: ping.normalized_os,
    osVersion: ping.normalized_os_version,
    architecture: ping.architecture,
    buildId: buildId,
    buildDate: buildDate,
    version: version,
    logo: logo,
  }
}

function estimateFirefoxVersion(buildDate: Date, channel: string): string {
  // Firefox releases roughly every 4 weeks, starting from Firefox 4.0 in March 2011
  const firefoxEpoch = new Date(2011, 2, 22) // March 22, 2011 - Firefox 4.0
  const weeksSinceEpoch = Math.floor((buildDate.getTime() - firefoxEpoch.getTime()) / (1000 * 60 * 60 * 24 * 7))
  const releasesSinceEpoch = Math.floor(weeksSinceEpoch / 4)
  const majorVersion = 4 + releasesSinceEpoch

  if (channel === "esr") {
    // ESR versions are based on regular releases but with longer support
    const esrBase = Math.floor(majorVersion / 8) * 8 + 4 // ESR every ~8 releases
    return `${esrBase}.0 ESR`
  }

  return `${majorVersion}.0`
}

export function getChannelColor(channel: string): string {
  switch (channel) {
    case "release":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
    case "beta":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
    case "nightly":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
    case "esr":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
  }
}

export function getOSIcon(os: string): string {
  switch (os.toLowerCase()) {
    case "windows":
      return "🪟"
    case "linux":
      return "🐧"
    case "darwin":
    case "macos":
      return "🍎"
    default:
      return "💻"
  }
}

export function getFirefoxLogo(channel: string): React.ComponentType {
  switch (channel) {
    case "beta":
      return FirefoxLogos.beta
    case "nightly":
      return FirefoxLogos.nightly
    case "esr":
      return FirefoxLogos.esr
    case "developer":
      return FirefoxLogos.developer
    default:
      return FirefoxLogos.release
  }
}
