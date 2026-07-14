# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Immich-cull is a React + TypeScript web application for culling duplicate photos from Immich photo libraries. The app provides side-by-side photo comparison with synchronized zoom/pan, keyboard-driven navigation, and non-destructive review workflows.

**Runtime**: Bun (preferred for its extensive standard library)
**Frontend**: React + TypeScript
**Backend Integration**: Immich API/SDK
**Deployment**: Docker

## Architecture Principles

1. **Separation of concerns**: Keep UI components separate from data/API logic
2. **State management**: Local review queue that syncs with Immich
3. **Configuration**: Use .env files for secrets and configuration (API keys, instance URLs, etc.)

## Key Features

- **Pinned comparison**: Pin one image and navigate through others while keeping reference
- **Synchronized zoom/pan**: Zoom/pan on pinned image automatically mirrors to comparison image
- **Keyboard-centric**: Map all actions (pin, swap, mark delete, skip, next) to keyboard shortcuts
- **Burst grouping**: Auto-cluster photos by timestamp proximity
- **Non-destructive workflow**: Queue decisions locally before committing to Immich

## Development Commands

**Prerequisites**: Bun must be installed (`curl -fsSL https://bun.sh/install | bash`)

Development workflow:
- Install dependencies: `bun install`
- Run dev server: `bun run dev` (starts on http://localhost:4200)
- Build for production: `bun run build`
- Preview production build: `bun run preview`
- Lint code: `bun run lint`

**Note**: The project uses Bun as the JavaScript runtime but Vite for bundling and dev server.

## Code Structure Considerations

When implementing, consider:

1. **Image handling abstraction**: Interface/adapter pattern for image sources (local filesystem vs. Immich API) to avoid UI component rewrites

2. **Review queue**: Standalone module
   - Independent of image source
   - Serializable state for undo/redo
   - Triggers Immich API delete operations

3. **Keyboard shortcuts**: Centralized key mapping configuration
   - User-customizable bindings
   - Action → handler mapping

4. **Zoom/pan sync**: State management for viewport transformations
   - Must apply identical transforms to both image panes
   - Consider performance for large images

## UI/UX Priorities

Use the frontend-design skill to create:
- Clean, minimal interface focused on the images
- Clear visual feedback for pinned state, pending actions
- Smooth zoom/pan interactions
- Intuitive keyboard shortcut hints
