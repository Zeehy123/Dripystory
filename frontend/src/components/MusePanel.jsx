import { useState } from "react";
import { api } from "../api";

const MODES = [
  { key: "premise", icon: "💡", label: "Spark an idea" },
  { key: "characters", icon: "🎭", label: "Characters" },
  { key: "twist", icon: "🌪️", label: "Plot twist" },
  { key: "continue", icon: "✍️", label: "Continue…" },
];

const seenStorageKey = (mode) => `muse_seen_${mode}`;

function getSeenTitles(mode) {
  try {
    const titles = JSON.parse(sessionStorage.getItem(seenStorageKey(mode)) || "[]");
    return Array.isArray(titles)
      ? titles.filter((title) => typeof title === "string")
      : [];
  } catch {
    return [];
  }
}

export default function MusePanel({ genre, content, onInsert }) {
  const [mode, setMode] = useState(null);
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  const ask = async (m) => {
    setMode(m);
    setError("");
    setLoading(true);
    const seenTitles = getSeenTitles(m);
    try {
      const d = await api.muse({
        mode: m,
        genre,
        context: content.slice(-6000),
        exclude_titles: seenTitles,
      });
      setResults((r) => ({ ...r, [m]: d.ideas }));
      const updatedTitles = [
        ...new Set([...seenTitles, ...d.ideas.map((idea) => idea.title)]),
      ].slice(-100);
      sessionStorage.setItem(seenStorageKey(m), JSON.stringify(updatedTitles));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // reuse cached ideas, except "continue" which depends on the latest text
  const pick = (m) =>
    results[m] && m !== "continue" ? (setMode(m), setError("")) : ask(m);

  const toText = (idea) =>
    mode === "continue" ? idea.body : `${idea.title} — ${idea.body}`;

  const mark = (tag) => {
    setFlash(tag);
    setTimeout(() => setFlash(""), 1500);
  };

  const ideas = mode ? results[mode] : null;

  return (
    <div className="muse">
      <h3>✨ The Muse</h3>
      <p className="muted">Stuck? Pick a spell.</p>

      <div className="muse-modes">
        {MODES.map((m) => (
          <button
            key={m.key}
            className={`mode ${mode === m.key ? "on" : ""}`}
            disabled={loading}
            onClick={() => pick(m.key)}
          >
            <span>{m.icon}</span>
            {m.label}
          </button>
        ))}
      </div>

      {mode === "continue" && !content.trim() && !loading && !ideas && (
        <p className="muted">
          Write a few sentences first, then I can continue them.
        </p>
      )}

      {error && <p className="error">{error}</p>}

      <div className="ideas">
        {loading &&
          [0, 1, 2].map((i) => <div key={i} className="idea skeleton" />)}

        {!loading &&
          ideas?.map((idea, i) => (
            <article
              key={`${mode}-${i}-${idea.title}`}
              className="idea"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <h4>{idea.title}</h4>
              <p>{idea.body}</p>
              <div className="idea-actions">
                <button
                  onClick={() => {
                    onInsert(toText(idea));
                    mark(`ins-${i}`);
                  }}
                >
                  {flash === `ins-${i}` ? "✓ Inserted" : "＋ Insert"}
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(toText(idea));
                    mark(`cp-${i}`);
                  }}
                >
                  {flash === `cp-${i}` ? "Copied" : "Copy"}
                </button>
              </div>
            </article>
          ))}
      </div>

      {!loading && ideas && (
        <button className="shuffle" onClick={() => ask(mode)}>
          ↻ Fresh ideas
        </button>
      )}
    </div>
  );
}
