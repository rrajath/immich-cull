# Immich Cull

A professional photo culling tool for comparing and selecting the best shots from your photo library.

## Current Status: Phase 1 Complete ✓

Phase 1 implements core image comparison functionality with local files only (no Immich integration yet).

### Features Implemented

- **Side-by-side image comparison**: Compare two images simultaneously
- **Keyboard-driven navigation**: Fast workflow without touching the mouse
  - `←` / `→` : Navigate through images
  - `P` : Pin/unpin an image for comparison
  - `S` : Swap left and right panes
  - `?` : Show keyboard shortcuts help
- **Synchronized zoom & pan**: Zoom and pan are mirrored across both images
  - Mouse wheel to zoom
  - Click and drag to pan
- **Image pinning**: Lock one image while navigating through others
- **Dark room aesthetic**: Professional UI optimized for focusing on your images

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) JavaScript runtime

### Installation

```bash
# Install dependencies
bun install
```

### Running the Application

```bash
# Start development server
bun run dev
```

Open http://localhost:4200 in your browser.

### Usage

1. **Load images**: Click "Load Images" or drag and drop photos onto the dropzone
2. **Navigate**: Use arrow keys to move through your images
3. **Pin for comparison**: Press `P` to pin the current left image
4. **Compare**: With an image pinned, use arrow keys to cycle through others for comparison
5. **Zoom**: Scroll to zoom in/out on both images simultaneously
6. **Pan**: Click and drag to pan around zoomed images
7. **Swap**: Press `S` to swap the left and right images

## Project Structure

```
src/
├── components/       # React components (ImagePane, ImageComparer, KeyboardHelp)
├── hooks/           # Custom React hooks (useImageComparer, useKeyboardShortcuts)
├── services/        # Image source abstraction layer
├── types/           # TypeScript type definitions
└── utils/           # Utility functions
```

## Roadmap

- **Phase 1** (Current): ✅ Local file comparison with keyboard navigation and synchronized zoom/pan
- **Phase 2**: Time-based burst grouping and non-destructive review queue
- **Phase 3**: Immich API integration
- **Phase 4**: Docker deployment

See [CLAUDE.md](./CLAUDE.md) for detailed architecture and development guidance.

## Tech Stack

- **Runtime**: Bun
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: CSS Modules
- **UI Design**: Professional dark room aesthetic with IBM Plex Mono typography

## License

MIT
