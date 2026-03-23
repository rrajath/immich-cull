# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Immich-cull is a React + TypeScript web application for culling duplicate photos from Immich photo libraries. The app provides side-by-side photo comparison with synchronized zoom/pan, keyboard-driven navigation, and non-destructive review workflows.

**Runtime**: Bun (preferred for its extensive standard library)
**Frontend**: React + TypeScript
**Backend Integration**: Immich API/SDK (planned for Phase 3+)
**Deployment**: Docker (planned for Phase 4)

## Development Phases

This project is being developed incrementally across 4 phases. **Always respect the current phase** - do not implement features from future phases without explicit approval.

### Phase 1 ✅ Complete
- Side-by-side image comparison with local files only
- Keyboard navigation (arrows for next/prev)
- Synchronized zoom and pan
- Image pinning for comparison (prevents deletion of pinned images)
- Non-destructive deletion queue with mark/commit/cancel workflow
- Keyboard shortcuts for all actions (mark, commit, cancel, reset zoom)
- Visual indicators for marked images
- **No Immich integration, no API keys, no backend**

### Phase 2 ✅ Complete
- **Time-based burst grouping** (photos grouped by 30-minute gap, configurable)
- **Library/Groups navigation** (HomePage with two viewing modes)
- **Groups view** with thumbnail stacks, photo counts, and dates
- **Group-specific culling** (navigate from groups to compare photos within that group)
- **Back to groups navigation** from Library view
- **Most recent first sorting** for groups
- Uses `file.lastModified` timestamps (Phase 3 will add EXIF timestamp extraction)
- Future enhancements: Enhanced review queue with keep/skip actions, Undo/redo mechanism

### Phase 3 ✅ Complete
- **Immich API integration** with REST API
- **Settings modal** for Immich URL and API key configuration (localStorage persistence)
- **Albums-based workflow**: Browse albums, view thumbnail grid, jump to comparison
- **Album detail view**: Thumbnail grid with click-to-jump functionality, scrollable pages
- **Pagination**: Load 20 assets at a time with inline "Load More" button in top bar
- **EXIF timestamp extraction** for accurate burst grouping (dateTimeOriginal → localDateTime → fileCreatedAt)
- **Server-side deletion** via Immich API (DELETE /api/assets endpoint)
- **Secure image loading**: API key in headers (not URL), images fetched as blobs
- **Storage management**: Display usage, clear cache button with instructions
- **Vite proxy** for development to avoid CORS issues
- **Connection testing** with helpful error messages
- **Notification system** for user feedback
- **Position preservation** when loading more photos
- **Jump to photo**: Click thumbnail to start comparison at that photo
- **Loading indicators**: Spinners during asset loading to prevent confusion
- **Image count display**: Shows "X/Y images loaded" format in album view
- **Scrollable views**: Both Library and Album detail pages support scrolling
- **Smart navigation**: Library button properly clears album state and loads date-based assets
- **Inline Load More**: Button appears in top bar when reaching end of list for seamless loading

### Phase 4
- Dockerization
- Integration with existing Docker setup
- Request existing docker files before implementation

## Architecture Principles

1. **Design for future phases**: Structure code to minimize refactoring when adding Immich integration and Docker deployment
2. **Separation of concerns**: Keep UI components separate from data/API logic to ease the transition from local files to Immich API
3. **State management**: Plan for local review queue that will eventually sync with Immich
4. **Configuration**: Use .env files for secrets and configuration (API keys, instance URLs, etc.)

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
- Run dev server: `bun run dev` (starts on http://localhost:5173)
- Build for production: `bun run build`
- Preview production build: `bun run preview`
- Lint code: `bun run lint`

**Note**: The project uses Bun as the JavaScript runtime but Vite for bundling and dev server.

## Code Structure Considerations

When implementing, consider:

1. **Image handling abstraction**: Create an interface/adapter pattern for image sources
   - Phase 1: Load from local filesystem/uploads
   - Phase 3: Load from Immich API
   - This prevents UI component rewrites

2. **Review queue**: Design as a standalone module
   - Independent of image source
   - Serializable state for undo/redo
   - Eventually will trigger Immich API delete operations
   - **Phase 1 browser limitation**: Cannot move actual files to trash due to browser security (File objects from input don't expose file paths). Deletion only removes from memory and revokes object URLs.
   - **Phase 3**: Will use Immich API for server-side deletion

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

## Phase Transition Protocol

When transitioning between phases:
1. Demonstrate current phase functionality
2. Wait for explicit approval to proceed
3. Review architecture to ensure smooth integration of next phase features
4. Refactor only if absolutely necessary (architecture should minimize this)
