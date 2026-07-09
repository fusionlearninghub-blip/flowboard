# Flowboard

A Trello-style kanban board for running small projects — drag-and-drop cards, multiple boards, tags, and priorities.

**Live demo:** _add your deployed URL here_
**Built by:** Kingsley Osayande

## Features
- Two independent boards (switchable via tabs), each with its own column state
- Drag-and-drop cards between columns using native HTML5 drag events
- A "Move to" dropdown on every card as a keyboard/touch-friendly alternative to dragging
- Add/delete cards inline, with tag, priority indicator, and assignee avatar
- Live search across all columns
- Dark/light theme toggle, responsive grid (4 → 2 → 1 columns)

## Tech stack (demo)
- React 18
- Native HTML5 Drag and Drop API
- Component-level state (no external state library needed at this scale)

## Recommended production stack
- **dnd-kit** in place of native drag events — smoother animations, sortable-within-column support, and better built-in accessibility (keep the "Move to" dropdown as a fallback regardless; it's good practice)
- A backend or **localStorage-backed persistence layer** so boards survive a refresh outside the demo environment

## Getting started
```bash
npm create vite@latest flowboard -- --template react
cd flowboard
npm install lucide-react
# recommended addition for the production stack above:
npm install @dnd-kit/core @dnd-kit/sortable
```

## What I'd improve next
- Swap native drag-and-drop for dnd-kit and add reordering *within* a column, not just between columns
- Add due dates and a simple filter by assignee/priority
- Persist board state (localStorage for a solo tool, or a backend for a shared one)

## Notes on the code
The board state is normalized per-column (`{ [columnId]: Card[] }`), which keeps drag-and-drop moves and re-renders cheap and makes swapping in dnd-kit later a contained change.