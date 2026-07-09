import React, { useState, useRef, useMemo } from "react";
import {
  Sun,
  Moon,
  Plus,
  X,
  Search,
  Trash2,
  GripVertical,
  Layers,
} from "lucide-react";

const TAG_COLORS = {
  design: "#6E93FF",
  bug: "#FF6B6B",
  feature: "#2FD9B9",
  research: "#E8B93F",
};

const COLUMN_DEFS = [
  { id: "todo", title: "To do" },
  { id: "in-progress", title: "In progress" },
  { id: "review", title: "Review" },
  { id: "done", title: "Done" },
];

function makeBoard(name, cards) {
  const columns = {};
  COLUMN_DEFS.forEach((c) => (columns[c.id] = []));
  cards.forEach((card) => columns[card.column].push(card));
  return { name, columns };
}

const INITIAL_BOARDS = {
  launch: makeBoard("Product Launch", [
    { id: "c1", column: "todo", title: "Write landing page copy", tag: "feature", assignee: "KO", priority: "high" },
    { id: "c2", column: "todo", title: "Fix mobile nav overlap", tag: "bug", assignee: "KO", priority: "medium" },
    { id: "c3", column: "in-progress", title: "Design pricing section", tag: "design", assignee: "KO", priority: "high" },
    { id: "c4", column: "review", title: "Competitor research doc", tag: "research", assignee: "KO", priority: "low" },
    { id: "c5", column: "done", title: "Set up analytics", tag: "feature", assignee: "KO", priority: "medium" },
  ]),
  personal: makeBoard("Personal Tasks", [
    { id: "p1", column: "todo", title: "Renew passport", tag: "research", assignee: "KO", priority: "medium" },
    { id: "p2", column: "in-progress", title: "Portfolio case studies", tag: "feature", assignee: "KO", priority: "high" },
  ]),
};

function ThemeToggle({ theme, setTheme }) {
  const isDark = theme === "dark";
  return (
    <button className="theme-switch" onClick={() => setTheme(isDark ? "light" : "dark")} aria-label="Toggle color theme">
      <span className={`theme-track ${isDark ? "is-dark" : ""}`}>
        <span className="theme-thumb">{isDark ? <Moon size={11} /> : <Sun size={11} />}</span>
      </span>
    </button>
  );
}

function PriorityDot({ level }) {
  const color = level === "high" ? "var(--danger)" : level === "medium" ? "#E8B93F" : "var(--accent-2)";
  return <span className="priority-dot" style={{ background: color }} />;
}

let idCounter = 100;
function newId() {
  idCounter += 1;
  return `card-${idCounter}`;
}

export default function Flowboard() {
  const [theme, setTheme] = useState("dark");
  const [boards, setBoards] = useState(INITIAL_BOARDS);
  const [activeBoard, setActiveBoard] = useState("launch");
  const [query, setQuery] = useState("");
  const [addingIn, setAddingIn] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftTag, setDraftTag] = useState("feature");
  const [dragCardId, setDragCardId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const inputRef = useRef(null);

  const board = boards[activeBoard];

  const filteredColumns = useMemo(() => {
    const result = {};
    COLUMN_DEFS.forEach((col) => {
      const cards = board.columns[col.id] || [];
      result[col.id] = query.trim()
        ? cards.filter((c) => c.title.toLowerCase().includes(query.trim().toLowerCase()))
        : cards;
    });
    return result;
  }, [board, query]);

  const updateBoard = (updater) => {
    setBoards((prev) => ({
      ...prev,
      [activeBoard]: updater(prev[activeBoard]),
    }));
  };

  const handleAddCard = (colId) => {
    if (!draftTitle.trim()) {
      setAddingIn(null);
      return;
    }
    const card = {
      id: newId(),
      column: colId,
      title: draftTitle.trim(),
      tag: draftTag,
      assignee: "KO",
      priority: "medium",
    };
    updateBoard((b) => ({
      ...b,
      columns: { ...b.columns, [colId]: [...b.columns[colId], card] },
    }));
    setDraftTitle("");
    setAddingIn(null);
  };

  const deleteCard = (colId, cardId) => {
    updateBoard((b) => ({
      ...b,
      columns: { ...b.columns, [colId]: b.columns[colId].filter((c) => c.id !== cardId) },
    }));
  };

  const moveCard = (cardId, fromCol, toCol) => {
    if (fromCol === toCol) return;
    updateBoard((b) => {
      const card = b.columns[fromCol].find((c) => c.id === cardId);
      if (!card) return b;
      const nextFrom = b.columns[fromCol].filter((c) => c.id !== cardId);
      const nextTo = [...b.columns[toCol], { ...card, column: toCol }];
      return { ...b, columns: { ...b.columns, [fromCol]: nextFrom, [toCol]: nextTo } };
    });
  };

  const onDragStart = (e, cardId, colId) => {
    setDragCardId({ cardId, colId });
    e.dataTransfer.effectAllowed = "move";
  };

  const onDropColumn = (e, toCol) => {
    e.preventDefault();
    setDragOverCol(null);
    if (dragCardId) {
      moveCard(dragCardId.cardId, dragCardId.colId, toCol);
      setDragCardId(null);
    }
  };

  return (
    <div className={`fl-shell ${theme}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

        .fl-shell {
          --bg: #FAFAF8; --surface: #FFFFFF; --surface-2: #F2F3F5;
          --ink: #12161F; --muted: #5B6472; --line: #E3E6EA;
          --accent: #2F5DFF; --accent-2: #0F9C88; --accent-soft: rgba(47,93,255,0.08);
          --danger: #D64545;
          --font-display: 'Space Grotesk', 'Segoe UI', sans-serif;
          --font-body: 'Inter', system-ui, sans-serif;
          --font-mono: 'JetBrains Mono', Menlo, monospace;
          background: var(--bg); color: var(--ink); font-family: var(--font-body);
          min-height: 100vh; transition: background 0.3s, color 0.3s;
        }
        .fl-shell.dark {
          --bg: #0B0E14; --surface: #121722; --surface-2: #171D2A;
          --ink: #E7EAF0; --muted: #8992A3; --line: #232938;
          --accent: #6E93FF; --accent-2: #2FD9B9; --accent-soft: rgba(110,147,255,0.10);
          --danger: #FF6B6B;
        }
        .fl-shell * { box-sizing: border-box; }
        .fl-wrap { max-width: 1160px; margin: 0 auto; padding: 28px 20px 60px; }

        .fl-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 20px; flex-wrap: wrap; }
        .fl-eyebrow { font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.1em; color: var(--accent-2); text-transform: uppercase; }
        .fl-title { font-family: var(--font-display); font-weight: 700; font-size: 26px; margin: 4px 0 6px; display: flex; align-items: center; gap: 9px; }
        .fl-sub { font-size: 13.5px; color: var(--muted); margin: 0; }

        .theme-track { width: 40px; height: 21px; border-radius: 999px; background: var(--surface-2); border: 1px solid var(--line); position: relative; transition: background 0.25s; }
        .theme-track.is-dark { background: var(--accent-soft); }
        .theme-thumb { position: absolute; top: 1px; left: 2px; width: 17px; height: 17px; border-radius: 50%; background: var(--surface); border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; color: var(--accent); transition: transform 0.28s cubic-bezier(.4,0,.2,1); }
        .theme-track.is-dark .theme-thumb { transform: translateX(19px); }
        .theme-switch { background: none; border: none; cursor: pointer; padding: 4px; }

        .toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; flex-wrap: wrap; }
        .board-tabs { display: flex; gap: 8px; }
        .board-tab { font-family: var(--font-mono); font-size: 12px; padding: 7px 13px; border-radius: 7px; border: 1px solid var(--line); background: var(--surface); color: var(--muted); cursor: pointer; }
        .board-tab.active { color: var(--ink); border-color: var(--accent); background: var(--accent-soft); }
        .search-row { position: relative; margin-left: auto; }
        .search-input { padding: 9px 12px 9px 34px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font-size: 13px; width: 220px; }
        .search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--muted); }

        .board-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; align-items: start; }
        @media (max-width: 980px) { .board-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .board-grid { grid-template-columns: 1fr; } }

        .column { background: var(--surface-2); border: 1px solid var(--line); border-radius: 12px; padding: 12px; min-height: 120px; transition: background 0.15s; }
        .column.drag-over { background: var(--accent-soft); }
        .column-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; padding: 0 4px; }
        .column-title { font-family: var(--font-display); font-weight: 700; font-size: 14px; }
        .column-count { font-family: var(--font-mono); font-size: 11px; color: var(--muted); background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 1px 8px; }

        .card { background: var(--surface); border: 1px solid var(--line); border-radius: 9px; padding: 12px; margin-bottom: 10px; cursor: grab; transition: border-color 0.15s, transform 0.15s; }
        .card:hover { border-color: var(--accent); }
        .card:active { cursor: grabbing; }
        .card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; margin-bottom: 8px; }
        .card-title { font-size: 13px; font-weight: 600; line-height: 1.35; }
        .drag-handle { color: var(--muted); flex-shrink: 0; }
        .card-meta { display: flex; align-items: center; justify-content: space-between; }
        .tag-chip { font-family: var(--font-mono); font-size: 10px; padding: 3px 8px; border-radius: 5px; text-transform: uppercase; letter-spacing: 0.03em; }
        .card-right { display: flex; align-items: center; gap: 8px; }
        .priority-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
        .avatar { width: 22px; height: 22px; border-radius: 50%; background: var(--accent-soft); color: var(--accent); font-family: var(--font-mono); font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
        .card-delete { background: none; border: none; color: var(--muted); cursor: pointer; padding: 2px; opacity: 0; transition: opacity 0.15s; }
        .card:hover .card-delete { opacity: 1; }
        .card-delete:hover { color: var(--danger); }
        .move-select { font-family: var(--font-mono); font-size: 10px; border: 1px solid var(--line); background: var(--surface); color: var(--muted); border-radius: 5px; padding: 2px 4px; margin-top: 8px; width: 100%; }

        .add-card-btn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 9px; border: 1px dashed var(--line); border-radius: 8px; background: transparent; color: var(--muted); font-size: 12.5px; cursor: pointer; }
        .add-card-btn:hover { border-color: var(--accent); color: var(--accent); }
        .add-form { background: var(--surface); border: 1px solid var(--line); border-radius: 9px; padding: 10px; margin-bottom: 10px; }
        .add-form textarea { width: 100%; border: none; background: transparent; color: var(--ink); font-size: 13px; resize: none; font-family: var(--font-body); min-height: 44px; }
        .add-form textarea:focus { outline: none; }
        .add-form-row { display: flex; align-items: center; justify-content: space-between; margin-top: 6px; }
        .tag-select { font-family: var(--font-mono); font-size: 11px; border: 1px solid var(--line); background: var(--surface-2); color: var(--ink); border-radius: 5px; padding: 3px 6px; }
        .add-form-actions { display: flex; gap: 6px; }
        .mini-btn { font-size: 12px; font-weight: 600; padding: 5px 10px; border-radius: 6px; border: none; cursor: pointer; }
        .mini-btn.primary { background: var(--accent); color: #fff; }
        .mini-btn.ghost { background: none; color: var(--muted); }
      `}</style>

      <div className="fl-wrap">
        <div className="fl-header">
          <div>
            <span className="fl-eyebrow">Project tracker</span>
            <h1 className="fl-title"><Layers size={22} /> Flowboard</h1>
            <p className="fl-sub">Drag cards between columns, or use the move menu on smaller screens.</p>
          </div>
          <ThemeToggle theme={theme} setTheme={setTheme} />
        </div>

        <div className="toolbar">
          <div className="board-tabs">
            {Object.entries(boards).map(([id, b]) => (
              <button
                key={id}
                className={`board-tab ${activeBoard === id ? "active" : ""}`}
                onClick={() => setActiveBoard(id)}
              >
                {b.name}
              </button>
            ))}
          </div>
          <div className="search-row">
            <Search size={14} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search cards…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="board-grid">
          {COLUMN_DEFS.map((col) => {
            const cards = filteredColumns[col.id] || [];
            return (
              <div
                key={col.id}
                className={`column ${dragOverCol === col.id ? "drag-over" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col.id);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => onDropColumn(e, col.id)}
              >
                <div className="column-head">
                  <span className="column-title">{col.title}</span>
                  <span className="column-count">{cards.length}</span>
                </div>

                {cards.map((card) => (
                  <div
                    key={card.id}
                    className="card"
                    draggable
                    onDragStart={(e) => onDragStart(e, card.id, col.id)}
                  >
                    <div className="card-top">
                      <span className="card-title">{card.title}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <button className="card-delete" onClick={() => deleteCard(col.id, card.id)} aria-label="Delete card">
                          <Trash2 size={13} />
                        </button>
                        <GripVertical size={14} className="drag-handle" />
                      </div>
                    </div>
                    <div className="card-meta">
                      <span className="tag-chip" style={{ background: `${TAG_COLORS[card.tag]}22`, color: TAG_COLORS[card.tag] }}>
                        {card.tag}
                      </span>
                      <div className="card-right">
                        <PriorityDot level={card.priority} />
                        <span className="avatar">{card.assignee}</span>
                      </div>
                    </div>
                    <select
                      className="move-select"
                      value={col.id}
                      onChange={(e) => moveCard(card.id, col.id, e.target.value)}
                      aria-label="Move card to column"
                    >
                      {COLUMN_DEFS.map((c) => (
                        <option key={c.id} value={c.id}>
                          Move to: {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}

                {addingIn === col.id ? (
                  <div className="add-form">
                    <textarea
                      ref={inputRef}
                      autoFocus
                      placeholder="Card title…"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleAddCard(col.id);
                        }
                        if (e.key === "Escape") setAddingIn(null);
                      }}
                    />
                    <div className="add-form-row">
                      <select className="tag-select" value={draftTag} onChange={(e) => setDraftTag(e.target.value)}>
                        {Object.keys(TAG_COLORS).map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      <div className="add-form-actions">
                        <button className="mini-btn ghost" onClick={() => setAddingIn(null)}>Cancel</button>
                        <button className="mini-btn primary" onClick={() => handleAddCard(col.id)}>Add</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button className="add-card-btn" onClick={() => setAddingIn(col.id)}>
                    <Plus size={13} /> Add card
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}