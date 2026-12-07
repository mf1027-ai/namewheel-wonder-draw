export interface Participant {
  id: string;
  name: string;
}

const STORAGE_KEY = "name-draw-participants-v1";

type ParticipantStorage = Pick<Storage, "getItem" | "setItem">;

function isParticipant(value: unknown): value is Participant {
  if (typeof value !== "object" || value === null) return false;
  if (!("id" in value) || !("name" in value)) return false;
  return typeof value.id === "string" && typeof value.name === "string";
}

export function readParticipants(storage: ParticipantStorage): Participant[] {
  try {
    const saved = storage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isParticipant) : [];
  } catch {
    return [];
  }
}

export function writeParticipants(storage: ParticipantStorage, participants: Participant[]) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(participants));
  } catch {
    // Keep the draw usable when browser storage is unavailable or full.
  }
}

export function removeDrawnParticipant(participants: Participant[], participantId: string) {
  return participants.filter((participant) => participant.id !== participantId);
}

export function parseNames(input: string) {
  return input
    .split(/[\n,;]+/)
    .map((name) => name.trim())
    .filter(Boolean);
}