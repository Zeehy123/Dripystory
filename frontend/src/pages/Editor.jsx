import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import GoalRing from "../components/GoalRing";
import { getGoal, getToday, addToday } from "../goal";
import { countWords } from "../util";
import MusePanel from "../components/MusePanel";
const COVERS = ["sunset", "ocean", "forest", "nebula", "rose", "gold"];
const SAVE_LABEL = {
  saved: "✓ Saved",
  saving: "Saving…",
  unsaved: "Unsaved changes…",
  error: "⚠ Couldn’t save. We’ll retry on your next edit.",
};

export default function Editor() {
  const { id } = useParams();
  const nav = useNavigate();
  const [s, setS] = useState(null);
  const [save, setSave] = useState("saved");
  const [focus, setFocus] = useState(false);
  const [today, setToday] = useState(getToday());
  const goal = getGoal();

  const ref = useRef(null);
  const area = useRef(null);
  const timer = useRef(null);
  const unsaved = useRef(false);
  const lastWords = useRef(0);

  useEffect(() => {
    api.stories
      .get(id)
      .then((d) => {
        ref.current = d;
        lastWords.current = countWords(d.content);
        setS(d);
      })
      .catch(() => nav("/"));
  }, [id]);

  const flush = async () => {
    clearTimeout(timer.current);
    const d = ref.current;
    if (!d) return;
    setSave("saving");
    try {
      const { title, genre, synopsis, content, status, cover } = d;
      await api.stories.update(id, {
        title,
        genre,
        synopsis,
        content,
        status,
        cover,
      });
      unsaved.current = false;
      setSave("saved");
    } catch {
      setSave("error");
    }
  };

  const change = (patch, countGoal = true) => {
    const next = { ...ref.current, ...patch };
    ref.current = next;
    setS(next);
    unsaved.current = true;
    setSave("unsaved");
    if ("content" in patch) {
      const w = countWords(next.content);
      const delta = w - lastWords.current;
      lastWords.current = w;
      if (delta > 0 && countGoal) {
        addToday(delta);
        setToday(getToday());
      }
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 900);
  };
  const insert = (text) => {
    change(
      { content: `${ref.current.content.trimEnd()}\n\n${text}`.trimStart() },
      false,
    );
    requestAnimationFrame(() => {
      if (area.current) area.current.scrollTop = area.current.scrollHeight;
    });
  };
  useEffect(() => {
    const warn = (e) => {
      if (unsaved.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      if (unsaved.current) flush();
    };
  }, [id]);

  if (!s) return <div className="splash">✒️</div>;

  const words = countWords(s.content);
  const published = s.status === "published";

  return (
    <div className={`write ${focus ? "focus" : ""}`}>
      <header className="write-top">
        <button className="btn" onClick={() => nav("/")}>
          ← Shelf
        </button>
        <span className={`save ${save}`}>{SAVE_LABEL[save]}</span>
        <div className="write-actions">
          <GoalRing words={today} goal={goal} size={44} />
          <button className="btn" onClick={() => setFocus(!focus)}>
            {focus ? "Exit focus" : "🌙 Focus"}
          </button>
          <button
            className={`btn ${published ? "" : "btn-gold"}`}
            onClick={() =>
              change({ status: published ? "draft" : "published" })
            }
          >
            {published ? "Move to drafts" : "Publish"}
          </button>
        </div>
      </header>

      <div className="write-body">
        <main className="page">
          <input
            className="title"
            value={s.title}
            placeholder="Untitled story"
            onChange={(e) => change({ title: e.target.value })}
          />
          <div className="meta-row">
            <input
              className="genre-input"
              value={s.genre}
              placeholder="Genre (fantasy, thriller…)"
              onChange={(e) => change({ genre: e.target.value })}
            />
            <div className="swatches">
              {COVERS.map((c) => (
                <button
                  key={c}
                  aria-label={c}
                  title={c}
                  className={`swatch ${s.cover === c ? "on" : ""}`}
                  style={{ background: `var(--cover-${c})` }}
                  onClick={() => change({ cover: c })}
                />
              ))}
            </div>
          </div>
          <textarea
            className="manuscript"
            value={s.content}
            autoFocus
            placeholder="Once upon a time…"
            onChange={(e) => change({ content: e.target.value })}
          />
          <footer className="counts">
            {words.toLocaleString()} words · ~
            {Math.max(1, Math.round(words / 230))} min read
          </footer>
        </main>
        <aside className="muse-slot">
          <MusePanel genre={s.genre} content={s.content} onInsert={insert} />
        </aside>
      </div>
    </div>
  );
}
