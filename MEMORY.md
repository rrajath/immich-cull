# Project Memory

This file tracks progress and implementation details for future Claude Code sessions.

## Project Overview

**Immich Cull** - A photo culling web application for comparing and selecting the best shots from an Immich photo library. Built with React, TypeScript, and Bun.

**Current Phase**: Phase 1 ✅ Complete
**Dev Server**: Running on http://localhost:5173/

## Phase Progress

### Phase 1: Local Image Comparison ✅ COMPLETE

**Commit**: `d3cc274` - "feat: implement Phase 1 - local image comparison tool"

Successfully implemented all Phase 1 requirements:

#### Features Implemented
- ✅ Side-by-side image comparison
- ✅ Drag-and-drop file upload
- ✅ Keyboard navigation (←/→ for next/prev)
- ✅ Image pinning (P key) - lock one image while comparing others
- ✅ Pane swapping (S key)
- ✅ Synchronized zoom (mouse wheel)
- ✅ Synchronized pan (click+drag)
- ✅ Keyboard shortcuts help overlay (? key)
- ✅ Professional "Dark Room" UI aesthetic

#### Architecture Decisions

1. **Image Source Abstraction** (`src/services/imageSource.ts`)
   - Created `IImageSource` interface for future flexibility
   - Phase 1: `LocalImageSource` handles file uploads and creates object URLs
   - Phase 3: Will add `ImmichImageSource` implementation
   - Exported singleton `imageSource` for easy swapping

2. **State Management** (`src/hooks/useImageComparer.ts`)
   - Custom hook managing: images array, left/right indices, pinned state, viewport (zoom/pan)
   - Navigation logic handles pinned vs unpinned states correctly
   - Viewport state synchronized across both panes

3. **Keyboard System** (`src/hooks/useKeyboardShortcuts.ts`)
   - Centralized keyboard event handling
   - Configurable shortcut mappings in `defaultShortcuts` array
   - Reserved shortcuts for Phase 2 (delete, skip) commented out

4. **Component Architecture**
   - `App.tsx`: File upload shell and main container
   - `ImageComparer.tsx`: Comparison state manager and control UI
   - `ImagePane.tsx`: Individual image viewer with zoom/pan interactions
   - `KeyboardHelp.tsx`: Modal overlay showing keyboard shortcuts
   - All components use CSS Modules for styling

5. **UI/UX Design**
   - Professional "Dark Room" aesthetic
   - Deep black backgrounds (#0a0a0a)
   - Warm amber accents (#f59e0b) - inspired by darkroom safelights
   - IBM Plex Mono typography for technical feel
   - Subtle film grain texture overlay
   - Geometric corner marks on pinned images
   - Smooth animations and transitions

#### Recent Fixes

1. **Zoom Sensitivity** ✅ FIXED (commit `e890a12`)
   - Reduced zoom delta from 10% to 2% per scroll event (0.98/1.02)
   - Provides much smoother and finer control when zooming

#### Known Issues & Improvements Needed

None at this time. Phase 1 is fully functional and ready for user testing.

#### File Structure

```
immich-cull/
├── src/
│   ├── components/
│   │   ├── ImageComparer.{tsx,module.css}
│   │   ├── ImagePane.{tsx,module.css}
│   │   └── KeyboardHelp.{tsx,module.css}
│   ├── hooks/
│   │   ├── useImageComparer.ts
│   │   └── useKeyboardShortcuts.ts
│   ├── services/
│   │   └── imageSource.ts
│   ├── types/
│   │   └── index.ts (ImageItem, ViewportState, PinnedState, IImageSource)
│   ├── App.{tsx,module.css}
│   ├── index.css (global styles, CSS variables)
│   └── main.tsx
├── public/
│   └── vite.svg (app icon)
├── CLAUDE.md (development guidance)
├── README.md (user documentation)
├── REQUIREMENTS.md (project requirements)
└── MEMORY.md (this file)
```

### Phase 2: Burst Grouping & Review Queue (NOT STARTED)

**Requirements**:
- Time-based burst grouping (cluster photos by timestamp)
- Non-destructive review queue (local state for delete/keep decisions)
- Undo mechanism before committing changes

**Architecture Considerations**:
- Review queue should be a standalone module in `src/services/reviewQueue.ts`
- Queue state should be serializable for undo/redo
- Burst grouping algorithm in `src/utils/burstGrouping.ts`
- UI additions needed: delete/keep buttons, commit button, undo button

### Phase 3: Immich API Integration (NOT STARTED)

**Requirements**:
- Immich API key authentication
- Connect to Immich instance
- Use Immich SDK for operations
- Fetch images from Immich instead of local files

**Architecture Considerations**:
- Create `ImmichImageSource` implementing `IImageSource`
- Add configuration in `.env` for API URL and key
- Update `imageSource` singleton to factory function
- May need to add Immich SDK as dependency

### Phase 4: Docker Deployment (NOT STARTED)

**Requirements**:
- Dockerization
- Integration with existing Docker setup
- Request existing docker files before implementation

## Development Commands

```bash
# Install dependencies
bun install

# Run dev server (http://localhost:5173)
bun run dev

# Build for production
bun run build

# Preview production build
bun run preview

# Lint code
bun run lint
```

## Tech Stack

- **Runtime**: Bun 1.3.11
- **Framework**: React 18.3.1
- **Language**: TypeScript 5.9.3
- **Build Tool**: Vite 5.4.21
- **Styling**: CSS Modules
- **Dev Server**: Currently running on http://localhost:5173/

## Git Repository

- **Branch**: master
- **Latest Commit**: e890a12 "fix: reduce zoom sensitivity for smoother control"
- **Previous Commits**:
  - d3cc274 "feat: implement Phase 1 - local image comparison tool"
- **Remote**: None configured yet

## Next Session Checklist

When starting a new session:

1. ✅ Read this MEMORY.md file
2. ✅ Review CLAUDE.md for architecture guidance
3. ✅ Check current phase status above
4. ✅ Review "Known Issues & Improvements Needed"
5. ✅ Start dev server if needed: `bun run dev`

## Important Notes

- **Phase boundaries**: Do NOT implement features from future phases without explicit user approval
- **Architecture first**: Always design with future phases in mind to minimize refactoring
- **Keyboard-centric**: All major actions should have keyboard shortcuts
- **UI consistency**: Maintain the "Dark Room" aesthetic (#0a0a0a bg, #f59e0b accents, IBM Plex Mono)
- **Image source abstraction**: Always use the `imageSource` abstraction, never directly handle files in components
