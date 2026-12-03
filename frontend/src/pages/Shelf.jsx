import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import GoalRing from "../components/GoalRing";
import { getGoal, setGoal, getToday } from "../goal";
import { timeAgo, greeting } from "../util";

const COVERS = ["sunset", "ocean", "forest", "nebula", "rose", "gold"];
const TABS = [
  ["", "All"],
  ["draft", "Drafts"],
  ["published", "Published"],
];

export default function Shelf() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [stories, setStories] = useState(null);
  const [tab, setTab] = useState("");
  const [error, setError] = useState("");
  const [goal, setGoalState] = useState(getGoal());

  useEffect(() => {
    setStories(null);
    api.stories
      .list(tab)
      .then(setStories)
      .catch((e) => setError(e.message));
  }, [tab]);

  const create = async () => {
    const cover = COVERS[Math.floor(Math.random() * COVERS.length)];
    const s = await api.stories.create({ cover });
    nav(`/write/${s.id}`);
  };

  const remove = async (e, s) => {
    e.stopPropagation();
    if (!confirm(`Delete "${s.title}"? This cannot be undone.`)) return;
    await api.stories.remove(s.id);
    setStories((list) => list.filter((x) => x.id !== s.id));
  };

  const editGoal = () => {
    const n = parseInt(prompt("Daily word goal?", goal), 10);
    if (n > 0) {
      setGoal(n);
      setGoalState(n);
    }
  };

  const total = stories ? stories.reduce((a, s) => a + s.word_count, 0) : 0;

  return (
    <div className="shelf">
      <header className="topbar">
        <div className="brand">
          <img src="/dripystory.svg" alt="" />
          DripyStory
        </div>
        <div className="topbar-right">
          <span className="muted">{user.username}</span>
          <button className="btn" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <section className="shelf-head">
        <div>
          <h1>
            {greeting()}, <em>{user.username}</em>
          </h1>
          <p className="muted">
            {stories
              ? `${stories.length} ${stories.length === 1 ? "story" : "stories"} · ${total.toLocaleString()} words`
              : "Dusting the shelves…"}
          </p>
        </div>
        <GoalRing words={getToday()} goal={goal} onClick={editGoal} />
      </section>

      <nav className="tabs">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            className={`tab ${tab === key ? "on" : ""}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
        <button className="btn btn-gold" onClick={create}>
          ＋ New story
        </button>
      </nav>

      {error && (
        <p className="error" style={{ padding: "0 5vw" }}>
          {error}
        </p>
      )}

      {stories && stories.length === 0 && (
        <div className="empty">
          <div className="empty-icon">📖</div>
          <h2>Your shelf is waiting</h2>
          <p className="muted">
            Every bestseller started as a blank page. Start yours.
          </p>
          <button className="btn btn-gold" onClick={create}>
            Write my first story
          </button>
        </div>
      )}

      <section className="books">
        {stories?.map((s) => (
          <article
            key={s.id}
            className="book"
            onClick={() => nav(`/write/${s.id}`)}
          >
            <div
              className="cover"
              data-cover={s.cover}
              style={{ background: `var(--cover-${s.cover})` }}
            >
              <span className={`ribbon ${s.status}`}>{s.status}</span>
              <button
                className="del"
                onClick={(e) => remove(e, s)}
                aria-label="Delete story"
              >
                ✕
              </button>
              {s.genre && <span className="genre">{s.genre}</span>}
              <h3>{s.title}</h3>
            </div>
            <p className="excerpt">
              {s.excerpt || "An empty page, full of promise…"}
            </p>
            <p className="meta">
              {s.word_count.toLocaleString()} words · {timeAgo(s.updated_at)}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
