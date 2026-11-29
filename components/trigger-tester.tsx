"use client";

import Link from "next/link";
import { useDeferredValue, useId, useMemo, useState } from "react";
import { band, rankSkills, type ScoreInput } from "@/lib/score";

const BAND_LABEL = { strong: "Strong match", likely: "Likely", weak: "Weak" } as const;

export function TriggerTester({
  skills,
  examples = [],
  focus,
  limit = 5,
  initial = "",
  label = "What would you ask your agent?",
}: {
  skills: ScoreInput[];
  examples?: string[];
  /** On a skill page: the skill whose rank to call out. */
  focus?: string;
  limit?: number;
  initial?: string;
  label?: string;
}) {
  const [query, setQuery] = useState(initial);
  const deferred = useDeferredValue(query);
  const id = useId();
  const ranked = useMemo(() => rankSkills(deferred, skills), [deferred, skills]);
  const shown = ranked.slice(0, limit);
  const max = shown[0]?.score ?? 1;
  const focusRank = focus ? ranked.findIndex((m) => m.name === focus) : -1;
  const focusTitle = focus ? skills.find((s) => s.name === focus)?.title : undefined;

  return (
    <div className="tester" data-testid="trigger-tester">
      <label htmlFor={`${id}-q`}>{label}</label>
      <input
        id={`${id}-q`}
        className="input"
        type="text"
        name="request"
        autoComplete="off"
        spellCheck={false}
        placeholder="e.g. merge the PR and deploy it"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {examples.length > 0 && (
        <div className="examples" aria-label="Examples">
          {examples.map((ex) => (
            <button key={ex} type="button" className="example" onClick={() => setQuery(ex)}>
              {ex}
            </button>
          ))}
        </div>
      )}
      <div aria-live="polite" aria-atomic="false">
        {deferred.trim() === "" ? (
          <p className="empty">Type a request to see which skills it would pull in.</p>
        ) : shown.length === 0 ? (
          <p className="empty">No skill here clearly matches that request. An agent would most likely answer it without one.</p>
        ) : (
          <>
            {focus && focusTitle && (
              <p className="empty" data-testid="focus-rank">
                {focusRank === 0
                  ? `${focusTitle} ranks first for this request.`
                  : focusRank > 0
                    ? `${focusTitle} ranks ${focusRank + 1} of ${ranked.length} for this request.`
                    : `${focusTitle} does not match this request.`}
              </p>
            )}
            <ol className="results" aria-label="Ranked matches">
              {shown.map((m, i) => (
                <li key={m.name} className={`result${i === 0 ? " top" : ""}`} data-skill={m.name}>
                  <Link href={`/skills/${m.name}`}>{m.title}</Link>
                  <span className="band-label">
                    {BAND_LABEL[band(m.score)]} <span className="num">{m.score.toFixed(1)}</span>
                  </span>
                  <span className="meter" aria-hidden="true">
                    <span style={{ transform: `scaleX(${Math.max(0.04, m.score / max)})` }} />
                  </span>
                  {(m.matched.length > 0 || m.words.length > 0) && (
                    <span className="why">
                      <span>Matched</span>
                      {m.matched.map((p) => (
                        <span key={p} className="phrase">
                          {p}
                        </span>
                      ))}
                      {m.matched.length === 0 && <span>description words: {m.words.join(", ")}</span>}
                    </span>
                  )}
                  {m.nearMiss && (
                    <span className="near-miss">
                      Lowered: close to its near miss <span className="phrase">{m.nearMiss}</span>
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
      <p className="disclaimer">
        A heuristic preview built from each skill’s description, triggers and trigger evals. Your agent makes the real choice
        from the description alone.
      </p>
    </div>
  );
}
