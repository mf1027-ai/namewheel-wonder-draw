import { createFileRoute } from "@tanstack/react-router";
import { Shuffle, Sparkles, Users, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  parseNames,
  readParticipants,
  removeDrawnParticipant,
  writeParticipants,
  type Participant,
} from "@/lib/draw-storage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Name Draw — Random Name Picker" },
      {
        name: "description",
        content: "Add a list of names, spin the bingo cage, and draw one person at random.",
      },
      { property: "og:title", content: "Name Draw — Random Name Picker" },
      {
        property: "og:description",
        content: "Add a list of names, spin the bingo cage, and draw one person at random.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const ballPositions = [
  { x: 255, y: 233 },
  { x: 331, y: 201 },
  { x: 418, y: 221 },
  { x: 482, y: 267 },
  { x: 285, y: 311 },
  { x: 375, y: 321 },
  { x: 454, y: 321 },
];

const sampleBalls = [
  { id: "sample-1", name: "?" },
  { id: "sample-2", name: "?" },
  { id: "sample-3", name: "?" },
  { id: "sample-4", name: "?" },
  { id: "sample-5", name: "?" },
  { id: "sample-6", name: "?" },
];

function Index() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [draft, setDraft] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [winnerName, setWinnerName] = useState("");
  const tickerRef = useRef<number | null>(null);
  const drawTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setParticipants(readParticipants(window.localStorage));
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (isReady) writeParticipants(window.localStorage, participants);
  }, [isReady, participants]);

  useEffect(
    () => () => {
      if (tickerRef.current !== null) window.clearInterval(tickerRef.current);
      if (drawTimeoutRef.current !== null) window.clearTimeout(drawTimeoutRef.current);
    },
    [],
  );

  function addParticipants(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const names = parseNames(draft);
    if (names.length === 0) return;

    const existing = new Set(participants.map((participant) => participant.name.toLocaleLowerCase()));
    const added = names
      .filter((name) => {
        const key = name.toLocaleLowerCase();
        if (existing.has(key)) return false;
        existing.add(key);
        return true;
      })
      .map((name) => ({ id: globalThis.crypto.randomUUID(), name }));

    if (added.length > 0) setParticipants((current) => [...current, ...added]);
    setDraft("");
    setWinnerName("");
    setDisplayName("");
  }

  function drawName() {
    if (isDrawing || participants.length === 0) return;

    const selected = participants[Math.floor(Math.random() * participants.length)];
    if (!selected) return;

    setWinnerName("");
    setIsDrawing(true);
    const names = participants.map((participant) => participant.name);
    tickerRef.current = window.setInterval(() => {
      const nextName = names[Math.floor(Math.random() * names.length)];
      if (nextName) setDisplayName(nextName);
    }, 90);

    drawTimeoutRef.current = window.setTimeout(() => {
      if (tickerRef.current !== null) window.clearInterval(tickerRef.current);
      tickerRef.current = null;
      drawTimeoutRef.current = null;
      setDisplayName(selected.name);
      setWinnerName(selected.name);
      setParticipants((current) => removeDrawnParticipant(current, selected.id));
      setIsDrawing(false);
    }, 2800);
  }

  const balls = participants.slice(0, ballPositions.length);
  const displayBalls = balls.length > 0 ? balls : sampleBalls;

  return (
    <div className="draw-page">
      <header className="topbar">
        <div className="brand-lockup">
          <span className="brand-stamp" aria-hidden="true">
            <Shuffle size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-name">Name Draw</span>
        </div>
        <div className="topbar-count" aria-live="polite">
          <Users size={16} aria-hidden="true" />
          <span>{participants.length} {participants.length === 1 ? "name" : "names"} in the cage</span>
        </div>
      </header>

      <main className="draw-layout">
        <section className="draw-theatre" aria-labelledby="page-title">
          <div className="theatre-heading">
            <span className="section-kicker">
              <span className="kicker-dot" aria-hidden="true" />
              THE DRAWING ROOM
            </span>
            <h1 id="page-title">Who’s next?</h1>
          </div>

          <div className={`machine-wrap${isDrawing ? " machine-is-spinning" : ""}`}>
            <svg
              className="machine-illustration"
              viewBox="0 0 760 620"
              role="img"
              aria-label={isDrawing ? "The name drum is spinning" : "A golden wire name-drawing drum"}
            >
              <g className="machine-shell">
                <ellipse className="cage-glass" cx="380" cy="250" rx="231" ry="182" />
                <g className="machine-balls">
                  {displayBalls.map((ball, index) => {
                    const position = ballPositions[index];
                    if (!position) return null;
                    const label = ball.name.length > 8 ? `${ball.name.slice(0, 7)}…` : ball.name;

                    return (
                      <g className="machine-ball" key={ball.id} transform={`translate(${position.x} ${position.y})`}>
                        <circle className={`ball-surface ball-tone-${index % 4}`} r="31" />
                        <circle className="ball-glint" cx="-10" cy="-12" r="5" />
                        <text className="ball-label" textAnchor="middle" y="4">
                          {label}
                        </text>
                      </g>
                    );
                  })}
                </g>
                <g className="cage-wire">
                  <ellipse cx="380" cy="250" rx="231" ry="182" />
                  <ellipse cx="380" cy="250" rx="190" ry="182" />
                  <ellipse cx="380" cy="250" rx="135" ry="182" />
                  <ellipse cx="380" cy="250" rx="72" ry="182" />
                  <ellipse cx="380" cy="250" rx="231" ry="145" />
                  <ellipse cx="380" cy="250" rx="231" ry="91" />
                  <ellipse cx="380" cy="250" rx="231" ry="39" />
                  <path d="M149 250H611M380 68V432" />
                  <path className="cage-rim" d="M170 141C221 91 296 68 380 68S539 91 590 141" />
                  <path className="cage-rim" d="M170 359C221 409 296 432 380 432s159-23 210-73" />
                </g>
              </g>

              <g className="machine-frame">
                <path d="M210 374 138 532M550 374l72 158M261 390l-32 142M499 390l32 142" />
                <path className="frame-base" d="m112 540 34-13h466l36 13-38 17H149z" />
                <path d="m578 270 78 13 3 30-77-7" />
                <path className="handle-stem" d="m651 294 45 4" />
                <path className="handle-grip" d="m690 288 23 2-2 17-24-2" />
                <path className="axle" d="M149 250h24m438 0h22" />
              </g>
              <g className="machine-track">
                <path d="M244 475h275c17 0 29 10 29 23v6H230v-6c0-13 3-23 14-23Z" />
                <path d="M253 485h283" />
                <circle cx="278" cy="495" r="10" />
                <circle cx="319" cy="495" r="10" />
                <circle cx="360" cy="495" r="10" />
              </g>
            </svg>
            <span className="machine-floor-shadow" aria-hidden="true" />
          </div>

          <div className="draw-controls">
            <div className={`draw-result${winnerName ? " result-is-winner" : ""}`} aria-live="polite">
              <span className="result-caption">
                <Sparkles size={15} aria-hidden="true" />
                {isDrawing ? "DRAWING NOW" : winnerName ? "THE PICK" : "UP NEXT"}
              </span>
              <p className="result-name">
                {isDrawing
                  ? displayName
                  : winnerName || (participants.length > 0 ? "Ready for a name" : "Add names to begin")}
              </p>
            </div>
            <Button
              className="draw-button"
              onClick={drawName}
              disabled={isDrawing || participants.length === 0}
              aria-label={isDrawing ? "Drawing a name" : "Draw one name"}
            >
              <Shuffle size={19} aria-hidden="true" />
              {isDrawing ? "Drawing…" : "Draw a name"}
            </Button>
          </div>
        </section>

        <aside className="roster" aria-labelledby="roster-title">
          <div className="roster-heading">
            <div>
              <span className="section-kicker">THE DRAW</span>
              <h2 id="roster-title">Participants</h2>
            </div>
            <span className="roster-total" aria-label={`${participants.length} remaining`}>
              {String(participants.length).padStart(2, "0")}
            </span>
          </div>

          <form className="add-form" onSubmit={addParticipants}>
            <label htmlFor="participant-names">Add names</label>
            <Textarea
              id="participant-names"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="One name per line"
              rows={4}
              disabled={isDrawing}
            />
            <div className="form-footer">
              <span className="form-note">Separate names with a new line or comma</span>
              <Button className="add-button" type="submit" disabled={!draft.trim() || isDrawing}>
                Add names
              </Button>
            </div>
          </form>

          <div className="roster-list-head">
            <span>Still in the draw</span>
            {participants.length > 0 && <span>{participants.length}</span>}
          </div>

          {participants.length > 0 ? (
            <ul className="participant-list">
              {participants.map((participant, index) => (
                <li className="participant-row" key={participant.id}>
                  <span className={`participant-marker marker-tone-${index % 4}`} aria-hidden="true" />
                  <span className="participant-name">{participant.name}</span>
                  <Button
                    className="remove-button"
                    variant="ghost"
                    size="icon"
                    type="button"
                    title={`Remove ${participant.name}`}
                    aria-label={`Remove ${participant.name}`}
                    disabled={isDrawing}
                    onClick={() => setParticipants((current) => current.filter((entry) => entry.id !== participant.id))}
                  >
                    <X size={17} aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-roster">
              <span className="empty-mark" aria-hidden="true">
                <Users size={19} />
              </span>
              <p>No names in the draw yet.</p>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
