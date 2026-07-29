# ML Sprint Tracker

A no-distraction dashboard for tracking competitive machine learning progress — competitions, model experiments, and skill-lab modules in one clean interface.

## Features

- **Competitions** — Track Kaggle, DrivenData, Zindi, and other platforms with deadlines and urgency indicators
- **Models** — Log experiments with scores, rankings, and status (experimenting → final)
- **Skill Labs** — Monitor courses and certifications with progress bars and deadlines
- **Dashboard stats** — At-a-glance view of active competitions, models in progress, and upcoming deadlines
- **Persistent storage** — All data saved to localStorage (no backend required)

## Quick Start

```bash
cd ml-sprint-tracker
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

Click **Load demo data** on first visit to see the app populated with sample entries.

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- localStorage for persistence

## Build

```bash
npm run build
npm run preview
```

## Hackathon Notes

Built for Hacklabify — a focused CRUD app serving the competitive ML niche with a clean, modern dark UI.
