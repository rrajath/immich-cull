# Project Memory

This file tracks progress and implementation details for future Claude Code sessions.

## Project Overview

**Immich Cull** - A photo culling web application for comparing and selecting the best shots from an Immich photo library. Built with React, TypeScript, and Bun.

**Current Phase**: Phase 3 ✅ Complete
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

### Phase 3: Immich API Integration ✅ COMPLETE

**Main Commit**: `d4168da` - "feat: add thumbnail grid view for albums with jump-to-photo functionality"

Successfully implemented comprehensive Immich integration with albums workflow, thumbnail grid, and secure API access:

#### Features Implemented

1. **Settings & Configuration**
   - ✅ Settings modal with Immich URL and API key input
   - ✅ Connection testing (validates /api/server/ping endpoint)
   - ✅ localStorage persistence for configuration
   - ✅ Storage usage display (shows MB/GB used with percentage)
   - ✅ Clear cache button with platform-specific instructions
   - ✅ Secure credential storage

2. **Albums Workflow**
   - ✅ Albums list view with thumbnails and asset counts
   - ✅ Album detail view with responsive thumbnail grid (200px min)
   - ✅ Click album → Thumbnail grid → Click photo → Comparison view
   - ✅ Jump to any photo: Click thumbnail #47 → Start comparison at photo 47/48
   - ✅ Photo index displayed on each thumbnail (#1, #2, etc.)
   - ✅ Filenames shown below thumbnails
   - ✅ Hover effects with amber border
   - ✅ Back to Albums navigation

3. **Pagination**
   - ✅ Load 20 assets at a time
   - ✅ "Load More Photos" button appears when more available
   - ✅ Position preserved when loading more (stays at current photo)
   - ✅ Loading state indicators

4. **EXIF Timestamps**
   - ✅ Extract dateTimeOriginal from exifInfo (primary)
   - ✅ Fallback to localDateTime (secondary)
   - ✅ Fallback to fileCreatedAt (tertiary)
   - ✅ Accurate burst grouping based on capture time

5. **Deletion**
   - ✅ Server-side trash deletion via Immich API
   - ✅ Soft delete (move to trash, not permanent)
   - ✅ Success/error notifications
   - ✅ Updated count display after deletion
   - ✅ Prevent deletion of pinned images

6. **Security & Performance**
   - ✅ API key only in request headers (never in URLs)
   - ✅ Images fetched as blobs, converted to object URLs
   - ✅ Proper memory management (revoke object URLs on unmount)
   - ✅ Vite proxy for development (avoids CORS)
   - ✅ Secure authentication flow

7. **UX Improvements**
   - ✅ Loading indicators when clicking albums
   - ✅ Navigation moved to top bar (no overlap with photos)
   - ✅ Filenames below photos (not overlapping)
   - ✅ Stats in top bar (not overlapping with buttons)
   - ✅ Smooth transitions and loading states
   - ✅ Error notifications with helpful messages
   - ✅ Scrollable pages (Library and Album detail views)
   - ✅ Image count display showing progress ("20/150 images loaded")
   - ✅ Inline Load More button in top bar (appears at end of list)
   - ✅ Smart navigation (Library button properly clears album state)
   - ✅ Date-based library pagination (7-day windows going backwards)

#### Architecture Decisions

1. **Immich Service** (`src/services/immichService.ts`)
   - REST API client for Immich server
   - Methods: getAlbums(), getAlbumAssets(), getAllAssets(), moveToTrash()
   - Secure image fetching: getAssetThumbnailUrl(), getAssetUrl() return Promise<string> (blob URLs)
   - EXIF timestamp extraction in assetsToImageItems()
   - Uses relative URLs in dev mode (proxy), full URLs in production

2. **Configuration Service** (`src/services/configService.ts`)
   - localStorage persistence for ImmichConfig (url, apiKey)
   - load(), save(), clear() methods
   - Singleton pattern for app-wide access

3. **Routing Structure**
   - `/` - HomePage (Library/Groups/Albums options)
   - `/library` - Comparison view (with optional ?albumId=X&startIndex=Y)
   - `/groups` - Groups view
   - `/albums` - Albums list
   - `/albums/:albumId` - Album detail (thumbnail grid)

4. **New Components**
   - `SettingsModal` - Configuration UI with connection test, storage display
   - `Notification` - Toast notifications (success/error/info)
   - `AlbumsListView` - Grid of albums with thumbnails
   - `AlbumDetailView` - Thumbnail grid for specific album
   - `AlbumThumbnail` - Async thumbnail loading component with memory management

5. **State Management Updates**
   - `useImageComparer`: Added preservePosition and startIndex parameters
   - `ImageComparer`: Added startIndex prop for jump-to-photo
   - `LibraryPage`: Stats state, loading states, top nav with stats display
   - `App.tsx`: Immich service, albums, loading/loadingMore states

6. **Type System Updates** (`src/types/index.ts`)
   - `ImageItem.file` now `File | null` (Immich assets have no File object)
   - `ImmichConfig` interface (url, apiKey)
   - `ImmichAlbum` interface (id, albumName, albumThumbnailAssetId, assetCount, etc.)
   - `ImmichAsset` interface (id, type, originalFileName, exifInfo, etc.)

7. **Vite Configuration** (`vite.config.ts`)
   - Proxy /api/* requests to Immich server in development
   - Avoids CORS issues during local development
   - changeOrigin: true, secure: false for self-signed certificates

#### File Structure Updates

```
immich-cull/
├── src/
│   ├── components/
│   │   ├── ImageComparer.{tsx,module.css} (updated: startIndex, stats callback)
│   │   ├── ImagePane.{tsx,module.css} (updated: removed imageName)
│   │   ├── KeyboardHelp.{tsx,module.css}
│   │   ├── SettingsModal.{tsx,module.css}    ← NEW
│   │   └── Notification.{tsx,module.css}     ← NEW
│   ├── hooks/
│   │   ├── useImageComparer.ts (updated: preservePosition, startIndex)
│   │   └── useKeyboardShortcuts.ts
│   ├── pages/
│   │   ├── HomePage.{tsx,module.css} (updated: Albums option)
│   │   ├── GroupsView.{tsx,module.css}
│   │   ├── LibraryPage.{tsx,module.css} (updated: top nav, stats, loading)
│   │   ├── AlbumsListView.{tsx,module.css}   ← NEW
│   │   └── AlbumDetailView.{tsx,module.css}  ← NEW
│   ├── services/
│   │   ├── imageSource.ts
│   │   ├── trashService.ts
│   │   ├── immichService.ts                  ← NEW
│   │   └── configService.ts                  ← NEW
│   ├── utils/
│   │   └── burstGrouping.ts
│   ├── types/
│   │   └── index.ts (updated: ImageItem.file nullable)
│   └── App.{tsx,module.css} (major updates: routing, Immich integration)
├── vite.config.ts (updated: proxy configuration)
└── package.json (updated: added @immich/sdk, react-router-dom, trash)
```

#### Commit History (Phase 3)

1. **[Phase 3 main]** - "feat: implement Phase 3 - Immich API integration"
2. **bc7566c** - "fix: improve connection test error handling and add CORS guidance"
3. **2056c5b** - "fix: use correct /api/server/ping endpoint"
4. **1923c60** - "fix: replace smart quotes with straight quotes in SettingsModal"
5. **77c9d88** - "fix: replace smart quotes with straight quotes in immichService"
6. **9b314b8** - "fix: add Vite proxy to avoid CORS issues"
7. **ecd4c7d** - "fix: secure image loading by using headers instead of query params"
8. **08d7aa6** - "fix: load album assets when clicking on an album"
9. **d8772fe** - "fix: improve UX with loading states, layout fixes, and image updates"
10. **99e4c63** - "fix: preserve position when loading more photos and move stats to top bar"
11. **bef8d14** - "fix: prevent infinite loop in stats update by using useEffect"
12. **e20e4be** - "feat: add storage usage display and cache clearing"
13. **d4168da** - "feat: add thumbnail grid view for albums with jump-to-photo functionality"
14. **2c2d377** - "feat: implement date-based pagination for Library with 7-day windows"
15. **89c1c83** - "fix: prevent thumbnail squishing by allowing grid to scroll naturally"
16. **7a9a7c9** - "fix: resolve thumbnail squishing and make Load More buttons visible"
17. **9a0dc44** - "fix: improve UX with scrolling, API corrections, and inline Load More"

#### Known Issues & Improvements

**Resolved**:
- ✅ CORS errors (fixed with Vite proxy)
- ✅ Smart quotes character encoding (replaced with straight quotes)
- ✅ API key exposure in URLs (now in headers only)
- ✅ Navigation overlapping photos (moved to top bar)
- ✅ Filenames overlapping photos (moved below)
- ✅ Position reset on Load More (now preserved)
- ✅ Stats overlapping buttons (moved to top bar)
- ✅ Infinite loop on stats update (fixed with useEffect)
- ✅ Album switching showing old photos (immediate clear + loading state)
- ✅ Album detail page not scrollable (added height: 100vh + overflow-y: auto)
- ✅ Library page not scrollable (same fix as album detail)
- ✅ Image count showing only loaded count (now shows "X/Y images loaded")
- ✅ Loading text instead of spinner in album view (added proper loading indicator)
- ✅ Top bar missing in comparison view (now always displayed)
- ✅ Library loading album images on navigation (fixed state clearing and routing)
- ✅ Auto-loading library on app mount (now loads on-demand when navigating to /library)
- ✅ Delete API endpoint incorrect (changed to DELETE /api/assets per Immich docs)
- ✅ Load More button at bottom interrupting flow (moved to top bar, appears at end of list)

**Future Enhancements**:
- Production build optimization
- Error retry mechanisms
- Bulk operations (mark multiple, batch delete)
- Keyboard shortcuts in thumbnail grid
- Search/filter in albums list
- Date range selector for Library view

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
- **Latest Commit**: 9a0dc44 "fix: improve UX with scrolling, API corrections, and inline Load More"
- **Commit History** (most recent first):
  - **9a0dc44** - "fix: improve UX with scrolling, API corrections, and inline Load More"
  - **7a9a7c9** - "fix: resolve thumbnail squishing and make Load More buttons visible"
  - **89c1c83** - "fix: prevent thumbnail squishing by allowing grid to scroll naturally"
  - **2c2d377** - "feat: implement date-based pagination for Library with 7-day windows"
  - **03e5378** - "feat: add Load All button for albums and thumbnail grid for Library"
  - **ad69a1b** - "docs: update project documentation with Phase 3 completion details"
  - **d4168da** - "feat: add thumbnail grid view for albums with jump-to-photo functionality"
  - **e20e4be** - "feat: add storage usage display and cache clearing"
  - **bef8d14** - "fix: prevent infinite loop in stats update by using useEffect"
  - **99e4c63** - "fix: preserve position when loading more photos and move stats to top bar"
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
