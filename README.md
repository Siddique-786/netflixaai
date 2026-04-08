# 🎬 Netflix AI+

A high-fidelity Netflix clone with an AI-powered movie discovery assistant, built with **React + Vite + Tailwind CSS**, integrating the **TMDB API** and **Google Gemini AI**.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎬 **Cinematic Splash Screen** | Animated red "N" zoom on every launch |
| 🔐 **Mock Login** | Dark Netflix-style login (any email/password) |
| 👤 **Profile Gate** | "Who's watching?" with 4 profiles saved to LocalStorage |
| 🦸 **Hero Billboard** | Live TMDB trending movie with backdrop + vignette |
| 🎞️ **Content Rows** | Trending Now, Top Rated, Action Movies — horizontally scrollable |
| 🔍 **Live Search** | Debounced TMDB search, replaces rows with CSS grid results |
| 💡 **Suggested For You** | Personalized recommendations based on watch history |
| ▶️ **YouTube Trailer Modal** | Full-screen trailer embed via TMDB video endpoint |
| 🤖 **AI Discovery Assistant** | Gemini-powered chat with movie recommendation cards |
| 💾 **Watch History** | LocalStorage tracks played movies for personalization |

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+
- npm 9+

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure API Keys

Create a `.env` file in the project root (already created for you):

```env
VITE_TMDB_API_KEY=your_tmdb_api_key_here
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

**Getting your keys:**
- **TMDB API Key** → [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api) (free account)
- **Gemini API Key** → [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) (free tier available)

> ⚠️ After adding keys, the Vite dev server hot-reloads automatically. No restart needed.

### 4. Run Development Server

```bash
npm run dev
```

Open [https://netflixaai.vercel.app/](https://netflixaai.vercel.app/) in your browser.

---

## 🧠 AI Discovery Assistant

The floating red **✦** button (bottom-right) opens the **Netflix AI+** chat assistant.

**How it works:**
1. Type your mood or a preference (e.g., *"I'm stressed, show me a comedy"*)
2. Gemini AI processes your message with a movie-recommender system prompt
3. The response appears as chat bubbles with:
   - A natural language explanation ("Recommended because…")
   - Clickable movie cards with real TMDB poster art
4. Clicking a card opens the YouTube trailer modal

**System Prompt Strategy:**
The Gemini model is instructed to always return structured JSON with `{ message, recommendations[] }` so UI cards are always rendered consistently.

**Fallback:**
If `VITE_GEMINI_API_KEY` is missing, the chat window shows a friendly setup guide instead of crashing.

---

## 🗂️ Project Structure

```
src/
├── api/
│   ├── tmdb.js          # TMDB API helpers
│   └── gemini.js        # Gemini AI integration
├── components/
│   ├── SplashScreen.jsx  # Cinematic intro animation
│   ├── LoginScreen.jsx   # Mock login
│   ├── ProfileGate.jsx   # Who's watching?
│   ├── Dashboard.jsx     # Main view orchestrator
│   ├── Navbar.jsx        # Fixed navbar with live search
│   ├── HeroBanner.jsx    # 70vh billboard
│   ├── ContentRow.jsx    # Horizontal scroll carousel
│   ├── SearchResults.jsx # CSS grid search view
│   ├── VideoModal.jsx    # YouTube trailer modal
│   └── AIAssistant.jsx   # Gemini chat FAB
└── App.jsx              # Routing: splash→login→profile→dashboard
```

---

## 🛠️ Tech Stack

- **React 19** + **Vite 8**
- **Tailwind CSS 4** (via `@tailwindcss/vite`)
- **Lucide React** (icons)
- **TMDB API** (movie data, images, trailers)
- **Google Gemini 2.0 Flash** (AI recommendations)

---

## 📝 Notes

- This is a frontend-only MVP — no backend or database
- Login accepts **any** email/password (mock auth)
- All state is stored in **LocalStorage**
- TMDB images are served from `image.tmdb.org`
