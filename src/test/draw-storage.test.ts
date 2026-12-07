import { beforeEach, describe, expect, it } from "vitest";

import {
  readParticipants,
  removeDrawnParticipant,
  writeParticipants,
  type Participant,
} from "@/lib/draw-storage";

describe("name draw storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("keeps participants available after the page is refreshed", () => {
    const saved: Participant[] = [
      { id: "person-1", name: "Alex" },
      { id: "person-2", name: "Jordan" },
    ];

    writeParticipants(window.localStorage, saved);

    expect(readParticipants(window.localStorage)).toEqual(saved);
  });

  it("removes the selected person from the remaining draw", () => {
    const participants: Participant[] = [
      { id: "person-1", name: "Alex" },
      { id: "person-2", name: "Jordan" },
    ];

    expect(removeDrawnParticipant(participants, "person-1")).toEqual([
      { id: "person-2", name: "Jordan" },
    ]);
  });
});