# Immich Cull

A fast, keyboard-driven tool for culling duplicate and near-duplicate photos from an [Immich](https://immich.app) photo library.

## Problem

Photo libraries — especially from burst mode or multi-shot sessions — accumulate near-identical photos: five shots of the same smile, three attempts at the same landscape. Sorting through them one at a time in a general-purpose photo app is slow, and there's no good way to compare two similar shots side by side, zoomed in, to decide which one is sharper or better framed. Immich Cull solves this by grouping photos taken close together in time and giving you a dedicated side-by-side comparison view with synchronized zoom/pan, so you can quickly decide what to keep and queue the rest for deletion — without touching your library until you confirm.

## Features

- **Side-by-side comparison**: Compare two photos at once with synchronized zoom and pan
- **Pinned comparison**: Pin one photo as a reference while cycling through others to compare against it
- **Burst grouping**: Photos are automatically clustered by timestamp proximity (using EXIF `dateTimeOriginal`) so near-duplicates are grouped together
- **Keyboard-centric workflow**: Every action (pin, swap, mark for deletion, skip, navigate, reset zoom) is mapped to a keyboard shortcut
- **Non-destructive review queue**: Mark photos for deletion, review your queue, then commit or cancel — nothing is deleted from Immich until you confirm
- **Immich integration**: Connects directly to your Immich instance via its REST API to browse albums and delete assets server-side
- **Album-based workflow**: Browse albums, view a thumbnail grid, and jump straight into comparison mode at any photo

## Tech Stack

- **Runtime**: [Bun](https://bun.sh)
- **Framework**: React 18 + TypeScript
- **Routing**: React Router
- **Build tool**: Vite
- **Backend integration**: [`@immich/sdk`](https://www.npmjs.com/package/@immich/sdk) against the Immich REST API
- **Styling**: CSS Modules

## Setup

### Prerequisites

- [Bun](https://bun.sh) — install with `curl -fsSL https://bun.sh/install | bash`
- A running [Immich](https://immich.app) instance and an API key for it (generate one from Immich under Account Settings → API Keys)

### Clone and install

```bash
git clone git@github.com:rrajath/immich-cull.git
cd immich-cull
bun install
```

### Run locally

```bash
bun run dev
```

Open http://localhost:4200 in your browser. On first launch, open Settings and enter your Immich instance URL and API key — these are stored in your browser's local storage.

### Other commands

```bash
bun run build     # type-check and build for production
bun run preview   # preview the production build locally
bun run lint      # lint the codebase
```

## Project Structure

```
src/
├── components/       # React components (ImagePane, ImageComparer, KeyboardHelp, ...)
├── hooks/            # Custom React hooks (useImageComparer, useKeyboardShortcuts, ...)
├── services/         # Immich API integration and image source abstraction
├── types/            # TypeScript type definitions
└── utils/            # Utility functions (burst grouping, EXIF parsing, ...)
```

## License

MIT
