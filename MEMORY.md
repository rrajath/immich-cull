# Project Memory

This file tracks progress and implementation details for future Claude Code sessions.

## Project Overview

**Immich Cull** - A photo culling web application for comparing and selecting the best shots from an Immich photo library. Built with React, TypeScript, and Bun.

**Current Phase**: Phase 2 ✅ Complete
**Dev Server**: Running on http://localhost:5173/

## Phase Progress

### Phase 1: Local Image Comparison ✅ COMPLETE

**Initial Commit**: `d3cc274` - "feat: implement Phase 1 - local image comparison tool"
**Enhancement Commit**: `e03ecd9` - "feat: add non-destructive deletion queue"

Successfully implemented all Phase 1 requirements including enhancements:

#### Features Implemented
- ✅ Side-by-side image comparison
- ✅ Drag-and-drop file upload
- ✅ Keyboard navigation (←/→ for next/prev)
- ✅ Image pinning (P key) - lock one image while comparing others
- ✅ Pane swapping (S key)
- ✅ Synchronized zoom (mouse wheel, 2% per scroll)
- ✅ Synchronized pan (click+drag)
- ✅ **Non-destructive deletion queue** (D to mark, Enter to commit, Esc to cancel)
- ✅ **Mark images for deletion** with visual indicators (red border, grayscale, trash icon)
- ✅ **Commit/Cancel workflow** - changes held in memory until committed
- ✅ **Prevent deletion of pinned images**
- ✅ **Reset zoom** button and keyboard shortcut (R key)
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
   - **Deletion queue**: `markedForDeletion` Set to track images marked for deletion
   - Navigation logic handles pinned vs unpinned states correctly
   - Viewport state synchronized across both panes
   - Methods: toggleMarkForDeletion, commitDeletions, cancelDeletions

3. **Keyboard System** (`src/hooks/useKeyboardShortcuts.ts`)
   - Centralized keyboard event handling
   - Configurable shortcut mappings in `defaultShortcuts` array
   - Full shortcuts: ←/→ (nav), P (pin), S (swap), D (mark), R (reset zoom), Enter (commit), Esc (cancel), ? (help)

4. **Component Architecture**
   - `App.tsx`: File upload shell and main container
   - `ImageComparer.tsx`: Comparison state manager and control UI
   - `ImagePane.tsx`: Individual image viewer with zoom/pan interactions
   - `KeyboardHelp.tsx`: Modal overlay showing keyboard shortcuts
   - All components use CSS Modules for styling

5. **UI/UX Design**
   - Professional "Dark Room" aesthetic
   - Deep black backgrounds (#0a0a0a)
   - Warm amber accents (#f59e0b) for pinned state
   - Red danger color (#ef4444) for deletion state
   - IBM Plex Mono typography for technical feel
   - Subtle film grain texture overlay
   - Geometric corner marks on pinned images
   - Smooth animations and pulsing glow effects
   - Visual feedback: red border + grayscale for marked images

#### Commit History

1. **d3cc274** - Initial Phase 1 implementation (comparison, navigation, zoom/pan, pinning)
2. **e890a12** - Fixed zoom sensitivity (10% → 2% per scroll)
3. **1cfb391** - Updated MEMORY.md
4. **e03ecd9** - Added deletion queue with mark/commit/cancel workflow

#### Known Issues & Improvements Needed

None at this time. Phase 1 is fully functional with all requested enhancements.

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

### Phase 2: Burst Grouping & Navigation ✅ COMPLETE

Successfully implemented time-based burst grouping with Library/Groups navigation:

#### Features Implemented
- ✅ **Time-based burst grouping** - Groups photos taken within 30-minute gap (configurable)
- ✅ **HomePage navigation** - Library and Groups options
- ✅ **Groups view** - Thumbnail stacks with photo counts and dates (mm/dd/yyyy)
- ✅ **Group-specific culling** - Navigate from group to compare only those photos
- ✅ **Back to groups** navigation button in Library view
- ✅ **Most recent first** sorting for groups
- ✅ **Responsive grid layout** for group thumbnails
- ✅ **Visual stack effect** - CSS layering for stacked photo appearance

#### Architecture Decisions

1. **Burst Grouping Algorithm** (`src/utils/burstGrouping.ts`)
   - `groupImagesByTime(images, gapMinutes)` - Main grouping function
   - Uses `file.lastModified` timestamps (Phase 1 limitation)
   - Configurable gap threshold (default 30 minutes)
   - Sorts groups by most recent first (newest → oldest)
   - Groups have: id, images[], startTime, endTime, date (mm/dd/yyyy)
   - TODO Phase 3: Extract EXIF timestamps for accurate grouping

2. **Routing Structure** (`src/App.tsx`)
   - React Router with BrowserRouter
   - Three routes: `/` (home), `/library` (comparison), `/groups` (group view)
   - `currentGroupImages` computed from URL query param `?groupId=X`
   - Auto-navigation to `/library` after file upload
   - Memoized group computation for performance

3. **New Components**
   - `HomePage.tsx` - Landing page with Library/Groups buttons
   - `GroupsView.tsx` - Grid of group thumbnails with stats
   - `LibraryPage.tsx` - Wrapper for ImageComparer with back navigation
   - All use CSS Modules matching "Dark Room" aesthetic

4. **Type System Updates** (`src/types/index.ts`)
   - Added `ImageGroup` interface (id, images, startTime, endTime, date)
   - Added `AppSettings` interface (burstGroupGapMinutes)
   - ImageItem already had `timestamp?` field (added in Phase 1 for future use)

#### File Structure Updates

```
immich-cull/
├── src/
│   ├── components/ (unchanged)
│   ├── hooks/ (unchanged)
│   ├── pages/           ← NEW
│   │   ├── HomePage.{tsx,module.css}
│   │   ├── GroupsView.{tsx,module.css}
│   │   └── LibraryPage.{tsx,module.css}
│   ├── services/ (unchanged)
│   ├── utils/           ← NEW
│   │   └── burstGrouping.ts
│   ├── types/
│   │   └── index.ts (added ImageGroup, AppSettings)
│   └── App.{tsx,module.css} (updated with routing)
```

#### Commit History

1. **16ea6cd** - Phase 2 main implementation (burst grouping, routing, new pages)
2. **aa267d6** - Fixed bottom buttons visibility and added Library/Groups header navigation
3. **ad41ea3** - Centered stats text and made keyboard help modal scrollable

#### Future Enhancements (deferred)
- Enhanced review queue with keep/skip actions
- Undo/redo mechanism for navigation history
- EXIF timestamp extraction (Phase 3)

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
- **Latest Commit**: ad41ea3 "fix: center stats text and make keyboard help modal scrollable"
- **Commit History** (most recent first):
  - **ad41ea3** - "fix: center stats text and make keyboard help modal scrollable"
  - **aa267d6** - "fix: restore bottom buttons visibility and add Groups navigation"
  - **16ea6cd** - "feat: implement Phase 2 - time-based burst grouping with navigation"
  - **de6cfde** - "feat: improve navigation and add trash service for deletions"
  - **3ab042c** - "docs: update MEMORY.md with Phase 1 enhancement details"
  - **e03ecd9** - "feat: add non-destructive deletion queue with mark/commit/cancel workflow"
  - **1cfb391** - "docs: update MEMORY.md with zoom sensitivity fix"
  - **e890a12** - "fix: reduce zoom sensitivity for smoother control"
  - **d3cc274** - "feat: implement Phase 1 - local image comparison tool"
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
