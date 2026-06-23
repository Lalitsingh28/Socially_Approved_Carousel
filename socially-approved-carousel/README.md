# Socially — Video Carousel

A performant short-video feed with lazy loading, IntersectionObserver-based auto-pause, optimistic likes, and share tracking.

## Tech Stack
- **Backend**: Node.js + Express, in-memory JSON store
- **Frontend**: React 18 + Vite, no external UI libraries

---

## Quick Start

### 1. Backend
```bash
cd backend
npm install
npm start        # runs on http://localhost:3001
# OR for auto-reload:
npm run dev
```

### 2. Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev      # runs on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

> Vite proxies `/api/*` → `http://localhost:3001` automatically.

---

## API Endpoints

| Method | Path         | Body                        | Description             |
|--------|--------------|-----------------------------|-------------------------|
| GET    | /api/videos  | —                           | Returns all videos      |
| POST   | /api/like    | `{ id }`                    | Increments like count   |
| POST   | /api/unlike  | `{ id }`                    | Decrements like count   |
| POST   | /api/share   | `{ id, platform? }`         | Increments share count  |

---

## Performance Architecture

### DOM Management
- **Outer feed**: Renders `<img>` thumbnails only. Zero `<video>` elements until the modal opens.
- **Inner carousel (modal)**: Only the **active video ± 1 neighbor** are mounted as `<video>` elements. All others are `null`. This caps live DOM nodes at ≤ 3 at any time.

### IntersectionObserver (two layers)
1. **Thumbnail lazy-load**: Each thumbnail card observes its own visibility and only loads the `<img>` `src` when it enters the viewport.
2. **Video auto-pause**: Every `<VideoPlayer>` attaches an IntersectionObserver (`threshold: 0.6`). If the video leaves view, it pauses automatically — even if another tab steals focus.

### Optimistic UI
- Likes update the local state immediately for instant feedback.
- The API call fires in the background.
- On network failure, the count reverts and a toast notifies the user.

---

## Project Structure

```
socially-approved-carousel/
├── backend/
│   ├── server.js       # Express API
│   ├── videos.json     # Persistent data store (read/write)
│   └── package.json
└── frontend/
    ├── index.html
    ├── vite.config.js  # Dev proxy to backend
    └── src/
        ├── main.jsx
        ├── App.jsx              # Root: state, API calls, layout
        ├── index.css            # Design tokens + global reset
        ├── hooks/
        │   ├── useIntersection.js   # IntersectionObserver hook
        │   └── useToast.js          # Toast notification hook
        └── components/
            ├── OuterFeed.jsx    # Thumbnail grid with lazy-load
            ├── VideoModal.jsx   # Inner carousel (±1 virtualization)
            ├── VideoPlayer.jsx  # Player: controls, progress, spinner
            └── Toast.jsx        # Animated notification
```


## Deployed links

```
Backend URL: https://socially-approved-carousel-tc09.onrender.com
Frontend URL: https://socially-approved-carousel-two.vercel.app/
```
