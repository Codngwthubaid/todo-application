/** Platform-aware keyboard hints for the search shortcut. */

function platformLabel(): string {
  if (typeof navigator === "undefined") return "";
  const userAgentPlatform = (
    navigator as Navigator & { userAgentData?: { platform?: string } }
  ).userAgentData?.platform;
  return `${userAgentPlatform ?? navigator.platform ?? ""} ${navigator.userAgent ?? ""}`;
}

const IS_MAC_LIKE = /mac|iphone|ipad|ipod/i.test(platformLabel());

export const SEARCH_SHORTCUT_LABEL = IS_MAC_LIKE ? "⌘K" : "Ctrl K";
