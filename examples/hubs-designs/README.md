# Hubs Designs: a Canva-style design editor

Hubs Designs is the artwork and design studio for Hubs Beats releases. It
is an original, dependency-free web app that recreates the look, feel
and core editing behaviour of an online graphic design editor in the style of
Canva. It was built as an REA case study: study a product's public UI and
behaviour, then rebuild the feature set with your own code.

Hubs Designs uses no Canva source code, logos, trademarks, templates or stock
assets. The branding is a placeholder, every icon, illustration and template
is drawn in code in this folder, and fonts come from Google Fonts (SIL Open
Font License).

## Run it

### On Windows: RUN HUBS DESIGNS

Install once by pasting this line into PowerShell (no admin needed):

```powershell
irm https://raw.githubusercontent.com/HubsBeats/rea/main/examples/hubs-designs/windows/install.ps1 | iex
```

Then type `RUN HUBS DESIGNS` in a Command Prompt, PowerShell window or the
Win+R box. It serves the app at http://localhost:8080 and opens it in your
browser; close the small "Hubs Designs" window to stop it. Type
`RUN HUBS DESIGNS UPDATE` to download the latest version. Everything lives
in `%LOCALAPPDATA%\HubsDesigns`, and `run.cmd` there in `bin\` is the
command itself.

### Anywhere else

Any static file server works. From the repository root:

```bash
python3 -m http.server 8080 --directory examples/hubs-designs
# then open http://localhost:8080
```

There is no build step and nothing to install. Designs, uploads and
thumbnails are saved in the browser's `localStorage`. The app was called
Pixelpad before; `js/migrate.js` moves work saved under the old name to the
new one the first time Hubs Designs opens, and design files exported as
`.pixelpad.json` still import (new exports are `.hubs-designs.json`).

## What it does

**Home screen**

- Gradient hero with search, and one-click design types (Instagram post,
  story, presentation, poster, A4, YouTube thumbnail, logo, whiteboard).
- Custom size, recent designs with thumbnails (open, rename, delete), and
  templates you can start from.

**Editor layout**

- Gradient top bar: Home, File menu (new, copy, save, download, import/export
  design JSON, delete), Resize (presets or custom, with content scaling),
  undo/redo, save status, editable title, Present and Share.
- Left rail with a collapsible object panel: Design (templates), Elements
  (searchable: 60 shapes, lines and arrows, 52 illustrations, 108 stickers,
  photo frames and grids, overlays), Text
  (heading/subheading/body and font combinations), Uploads (file picker or
  drag-and-drop), Draw (pen, marker, highlighter), Layers and Projects.
- Contextual toolbar that changes with the selection: font picker with
  search, size stepper, text color, bold/italic/underline/uppercase,
  alignment, letter and line spacing; shape fill and border; line weight,
  style and arrow head; image adjustments (brightness, contrast, saturation,
  blur), flip and "fill page"; plus Position (arrange, align, exact
  geometry), Transparency, Lock, Duplicate and Delete. With nothing
  selected, it edits the page background (colors and gradients).
- Pages stacked in a scrolling workspace, each with title, move, duplicate,
  delete and add-page controls; bottom bar with notes, page indicator, zoom
  slider/presets, fit and a page grid view with drag-to-reorder.

**Canvas interactions**

- Click, shift-click and marquee selection; drag to move with smart
  alignment guides that snap to page and element edges and centres (hold
  Alt to skip snapping).
- Eight resize handles (corners keep aspect ratio for images and text; text
  corners scale the font, side handles change the wrap width), and a rotate
  handle that snaps to 45° (or 15° steps with Shift).
- Double-click or Enter to edit text in place; drag items from the side
  panel onto a page; right-click context menu.
- Undo/redo history, autosave, PNG/JPG export per page or for all pages at
  0.5×/1×/2×, and a full-screen Present mode with speaker notes.

**Poster and cover effects** (added while rebuilding a 1536×2720 reel cover)

- "Reel cover" size (1536 × 2720) and two reel cover templates
  ("night crew", "split statue") with distressed condensed titles.
- Text Effects panel: drop shadow and hard offset echo (offset, blur,
  opacity, color), outline, and a seeded distress/grunge texture (wear,
  texture size, shuffle) that cuts through the glyphs and their shadow.
  Presets: None, Drop shadow, Offset echo, Outline, Grunge.
- Text width (horizontal stretch 50–200%) and font weight (Light to Black),
  plus the Anton display font. Letter spacing goes up to 0.8em for spaced
  brand lines.
- Gradient fills for shapes: linear (angle) or radial (centre), with a
  color, opacity and position per stop. Elements > Overlays adds ready-made
  bottom fade, top fade, vignette and color glow layers.
- Blend modes for every element (multiply, screen, overlay, soft light,
  darken, lighten, color dodge) in the Transparency popover.
- Large photo uploads are scaled down (long edge capped at the design's long
  edge, at least 2048px) so they do not fill browser storage and stop
  autosave.
- Every effect is drawn by the same helpers on the canvas and in the PNG
  export (`js/effects.js`), so downloads match what you see.

**Brand kits** (Brand tab)

- Kits hold brand colors (name, value and usage), brand fonts (heading,
  subheading, body), text styles that include effects, logos, photos, brand
  templates and written guidelines.
- Click a color to apply it to the selection or the page background. Click a
  text style to add it, or select text first to restyle it. Click a photo to
  put it behind everything on the page, and "Save selected text as a style"
  to capture a look.
- Brand colors appear first in every color picker and brand fonts first in
  the font list. "Apply brand to this page" switches fonts and moves each
  color to the nearest brand color.
- New, duplicate, export and import kits as `.brand.json` files. Kits are
  saved in this browser.
- Ships with **Drill Design** (from the Drill Design design system: night,
  bone, signal-orange and smoke, Anton title, Barlow credit, distress,
  title band, film grain) and its brand templates: two reel covers and a
  3000 × 3000 release cover. Editing a built-in kit saves a local copy you
  can reset.
- Overlays add a "Title band" (soft black band behind a title) and "Film
  grain" (a locked overlay layer that lets clicks through).

**Keyboard shortcuts**

| Keys                       | Action                            |
| -------------------------- | --------------------------------- |
| Ctrl/Cmd + Z, Shift + Z, Y | Undo / redo                       |
| Ctrl/Cmd + C, X, V, D      | Copy, cut, paste, duplicate       |
| Ctrl/Cmd + A               | Select all on the page            |
| Ctrl/Cmd + B, I, U         | Bold, italic, underline           |
| Ctrl/Cmd + ] / [ (+ Alt)   | Forward / backward (front / back) |
| Ctrl/Cmd + = / - / 0       | Zoom in / out / fit               |
| Ctrl/Cmd + Enter           | Add a page                        |
| T, R, C, L                 | Add text, rectangle, circle, line |
| Arrows (+ Shift)           | Nudge 1px (10px)                  |
| Delete / Backspace, Escape | Delete, deselect                  |

## Code map

| File                              | Responsibility                                                  |
| --------------------------------- | --------------------------------------------------------------- |
| `js/model.js`                     | Design/page/element model, presets, fonts, palette              |
| `js/store.js`                     | State, selection, undo history, `localStorage` saves            |
| `js/shapes.js`                    | Shape geometry as SVG paths (shared with the exporter)          |
| `js/canvas.js`                    | DOM rendering of pages, elements and selection overlay          |
| `js/interact.js`                  | Move, resize, rotate, marquee, smart guides, text edit, drawing |
| `js/actions.js`                   | Editing commands (arrange, align, clipboard, pages, resize)     |
| `js/toolbar.js`                   | Contextual toolbar and its popovers                             |
| `js/panels.js`, `js/layers.js`    | Side rail and object panel tabs                                 |
| `js/library.js`                   | Original illustrations, text presets and templates              |
| `js/exporter.js`                  | Canvas rasteriser for PNG/JPG, thumbnails and Present           |
| `js/effects.js`                   | Text shadow/outline/distress, gradient fills, grain, blending   |
| `js/brand.js`, `js/brandpanel.js` | Brand kits (data, storage, import/export) and the Brand tab     |
| `js/presenter.js`                 | Page grid view and Present mode                                 |
| `js/editor.js`, `js/home.js`      | Page bootstraps                                                 |

## Tests

`tests/smoke.mjs` serves the app, drives it with Playwright's Chromium and
checks 27 end-to-end flows (carrying over work saved under the old name,
adding, moving with guides, resizing, rotating, text editing, toolbar
changes, layers, drawing, templates, pages, resize, PNG download, Present,
autosave, reel template, text effects, overlays, blend modes, brand kits,
film grain and the Elements library):

```bash
node examples/hubs-designs/tests/smoke.mjs --shots /tmp/hubs-designs-shots
```

## How REA fits in

The editor's behaviour was taken from public descriptions of Canva's editor
(menu bar, object panel tabs, floating toolbar, page controls, scroll and
grid views, zoom and notes). To go further against the live product, point
REA's passive browser tools at your own signed-in Chrome session. Start
Chrome with a debugging port and open a design:

```bash
google-chrome --remote-debugging-port=9222 --user-data-dir="$HOME/.rea-chrome"
rea list-browser-targets http://127.0.0.1:9222
rea inspect-web-page http://127.0.0.1:9222 TARGET_ID --include-accessibility-text
rea capture-web-screenshot http://127.0.0.1:9222 TARGET_ID
rea inspect-web-event-listeners http://127.0.0.1:9222 TARGET_ID '[aria-label="Undo"]'
rea observe-web-execution http://127.0.0.1:9222 TARGET_ID --observation-ms 10000
```

`inspect-web-page` gives the DOM and accessibility structure (useful for
layout and control inventory), `observe-web-execution` shows which code runs
while you perform an action such as dragging an element, and the
screenshot tools let you compare your rebuild against the original with
`compare-web-screenshots`. The same commands were run against Hubs Designs
itself to check the workflow end to end. Use what you learn to understand
behaviour, and keep the implementation, branding and assets your own.

## One-link hosting

`python3 examples/hubs-designs/build-single.py OUT_DIR` builds a version
where the home screen and editor share one document, for hosts that serve a
single page (such as a claude.ai artifact). There, downloads go through the
host's save prompt when it offers one.

**Elements library**

- Search box over every element (names and tags such as "music", "badge",
  "arrow").
- 60 shapes in five groups: basic shapes, polygons and stars, arrows,
  callouts and labels, and symbols and icons (music notes, vinyl, play,
  location pin, mail, calendar and more). All are recolorable vector
  shapes; shapes with holes use the even-odd fill rule on screen and in
  exports.
- Lines: solid, dashed, dotted, thick, single and double arrows (the toolbar
  gets an "arrow start" toggle).
- 52 original illustrations grouped as music, abstract, hand-drawn, nature
  and badges ("out now", "new single", "live", "coming soon" and more).
- 108 emoji stickers in seven groups.
- Frames: 16 shapes (square, portrait, circle, arch, blob, heart, star,
  badge and more) that crop an image. Drop a photo or a graphic on a frame,
  or click an image tile while an empty frame is selected, to fill it. The
  image toolbar's "Frame shape" picker changes or removes the crop.
- Grids: 7 photo layouts (columns, rows, 2 x 2, 1 + 2, hero + 3, 3 x 3)
  made of frames that fill the page.
