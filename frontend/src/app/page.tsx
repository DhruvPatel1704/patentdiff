"use client";

import { useState } from "react";

type MatchResult = {
  element_a: string;
  best_match_b: string;
  score: number;
};

type CompareResponse = {
  matches: MatchResult[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// Maps a 0-1 cosine similarity score to a green highlight whose strength
// scales with the score, so stronger matches visually stand out more.
function scoreHighlight(score: number) {
  const clamped = Math.min(Math.max(score, 0), 1);
  const alpha = 0.08 + clamped * 0.55;
  return { backgroundColor: `rgba(34, 197, 94, ${alpha})` };
}

export default function Home() {
  // useState gives this component a piece of state that survives between
  // re-renders. Calling its setter (e.g. setClaimA) schedules a re-render
  // with the new value — it never mutates the old value in place.
  const [claimA, setClaimA] = useState("");
  const [claimB, setClaimB] = useState("");
  const [matches, setMatches] = useState<MatchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data flow for the whole page: typing in a textarea updates claimA/claimB
  // state -> clicking Compare calls handleCompare -> POST /compare sends
  // both claims to FastAPI -> the backend splits each into elements, embeds
  // them, and ranks Claim B elements by pgvector cosine distance against
  // each Claim A element -> the JSON response lands in `matches` state ->
  // React re-renders the results grid below from that state.
  async function handleCompare() {
    setLoading(true);
    setError(null);
    setMatches(null);

    try {
      const res = await fetch(`${API_URL}/compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim_a: claimA, claim_b: claimB }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.detail ?? `Request failed (${res.status})`);
      }

      const data: CompareResponse = await res.json();
      setMatches(data.matches);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-10 dark:bg-black">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          PatentDiff — Claim Comparison
        </h1>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="claimA"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Claim A
            </label>
            {/* A "controlled" textarea: its displayed value always comes from
                React state, and every keystroke flows back through onChange
                to update that state. This keeps the DOM and state in sync. */}
            <textarea
              id="claimA"
              value={claimA}
              onChange={(e) => setClaimA(e.target.value)}
              rows={10}
              placeholder="A wireless mouse comprising a housing; an optical sensor configured to detect surface movement; a battery compartment"
              className="rounded-md border border-zinc-300 bg-white p-3 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="claimB"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Claim B
            </label>
            <textarea
              id="claimB"
              value={claimB}
              onChange={(e) => setClaimB(e.target.value)}
              rows={10}
              placeholder="A cordless computer mouse having a body; an optical sensor for tracking movement across a surface; a rechargeable power cell"
              className="rounded-md border border-zinc-300 bg-white p-3 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        <button
          onClick={handleCompare}
          disabled={loading || !claimA.trim() || !claimB.trim()}
          className="w-fit rounded-md bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {loading ? "Comparing..." : "Compare"}
        </button>

        {error && (
          <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        {matches && (
          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
              Results
            </h2>

            <div className="hidden grid-cols-[1fr_1fr_100px] gap-3 sm:grid">
              <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Claim A element
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Best match in Claim B
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Score
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {/* `key` tells React which DOM node corresponds to which array
                  item across re-renders, so it can update rows in place
                  instead of rebuilding the whole list. Index is safe here
                  since this list is replaced wholesale on every compare. */}
              {matches.map((match, i) => (
                <div
                  key={i}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_100px]"
                >
                  <div className="rounded-md border border-zinc-200 bg-white p-3 text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                    {match.element_a}
                  </div>
                  <div
                    style={scoreHighlight(match.score)}
                    className="rounded-md border border-zinc-200 p-3 text-sm text-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
                  >
                    {match.best_match_b}
                  </div>
                  <div className="flex items-center justify-center rounded-md border border-zinc-200 p-3 text-sm font-mono text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
                    {match.score.toFixed(4)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
