import { CardCategory, SavedCardRecord } from "./types";

const HISTORY_KEY = "sevacraft_saved_cards_v1";
const LEGACY_HISTORY_KEY = "smartcsc_saved_cards_v1";
const PINNED_KEY = "sevacraft_pinned_tools_v1";
const LEGACY_PINNED_KEY = "smartcsc_pinned_tools_v1";

function readWithLegacyFallback(primaryKey: string, legacyKey: string): string | null {
  const current = localStorage.getItem(primaryKey);
  if (current !== null) return current;
  const legacy = localStorage.getItem(legacyKey);
  if (legacy !== null) {
    try {
      localStorage.setItem(primaryKey, legacy);
    } catch {
      // ignore quota errors
    }
    return legacy;
  }
  return null;
}

export function getSavedCards(): SavedCardRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = readWithLegacyFallback(HISTORY_KEY, LEGACY_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCardRecord(
  record: Omit<SavedCardRecord, "id" | "createdAt" | "updatedAt"> & { id?: string }
): SavedCardRecord {
  const existing = getSavedCards();
  const now = new Date().toISOString();

  if (record.id) {
    const idx = existing.findIndex((item) => item.id === record.id);
    if (idx >= 0) {
      const updated: SavedCardRecord = {
        ...existing[idx],
        ...record,
        id: record.id,
        updatedAt: now,
      };
      existing[idx] = updated;
      localStorage.setItem(HISTORY_KEY, JSON.stringify(existing));
      return updated;
    }
  }

  const created: SavedCardRecord = {
    ...record,
    id: record.id || `${record.category}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
    updatedAt: now,
  };
  const next = [created, ...existing].slice(0, 100);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return created;
}

export function deleteCardRecord(id: string): SavedCardRecord[] {
  const next = getSavedCards().filter((item) => item.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return next;
}

export function getCardById(id: string): SavedCardRecord | undefined {
  return getSavedCards().find((item) => item.id === id);
}

export function getCardsByCategory(category: CardCategory): SavedCardRecord[] {
  return getSavedCards().filter((item) => item.category === category);
}

export function exportHistoryJson(): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      source: "SevaCraft Studio",
      cards: getSavedCards(),
    },
    null,
    2
  );
}

export function importHistoryJson(jsonText: string): { added: number; total: number } {
  const parsed = JSON.parse(jsonText);
  const incoming: SavedCardRecord[] = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.cards)
      ? parsed.cards
      : [];

  if (!incoming.length) {
    throw new Error("No valid card records found in backup file.");
  }

  const existing = getSavedCards();
  const existingIds = new Set(existing.map((c) => c.id));
  const fresh = incoming.filter((c) => c && c.id && c.category && !existingIds.has(c.id));
  const merged = [...fresh, ...existing].slice(0, 200);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(merged));
  return { added: fresh.length, total: merged.length };
}

export function getPinnedTools(): string[] {
  if (typeof window === "undefined") return ["farmer-id", "aadhaar-card", "pan-card", "pvc-sheet"];
  try {
    const raw = readWithLegacyFallback(PINNED_KEY, LEGACY_PINNED_KEY);
    if (!raw) return ["farmer-id", "aadhaar-card", "pan-card", "pvc-sheet"];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return ["farmer-id", "aadhaar-card", "pan-card", "pvc-sheet"];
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
