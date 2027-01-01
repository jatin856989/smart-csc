const PINNED_KEY = "sevacraft_pinned_tools_v1";
const LEGACY_PINNED_KEY = "smartcsc_pinned_tools_v1";
const DEFAULT_PINNED = ["farmer-id", "aadhaar-card", "pan-card", "pvc-sheet"];

export function getPinnedTools(): string[] {
  if (typeof window === "undefined") return DEFAULT_PINNED;
  try {
    const raw = localStorage.getItem(PINNED_KEY) ?? localStorage.getItem(LEGACY_PINNED_KEY);
    if (!raw) return DEFAULT_PINNED;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_PINNED;
  } catch {
    return DEFAULT_PINNED;
  }
}

export function togglePinnedTool(toolId: string): string[] {
  const current = getPinnedTools();
  const next = current.includes(toolId)
    ? current.filter((id) => id !== toolId)
    : [toolId, ...current];
  localStorage.setItem(PINNED_KEY, JSON.stringify(next));
  return next;
}
