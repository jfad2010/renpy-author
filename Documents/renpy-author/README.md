
# Ren'Py Author (MVP)

A minimal VS Code extension that gives you a clean authoring panel and simple commands to append Ren'Py snippets into the *right* files in your project (e.g., characters → `20_characters.rpy`, images → `10_images.rpy`, variables → `00_vars.rpy`, dialogue/labels → `40_labels_main.rpy`).

## Quick Start
1. Open your Ren'Py game folder in VS Code (the one with `00_vars.rpy` etc.).
2. Copy this folder into your project or anywhere on disk.
3. In this folder, run: `npm install` then `npm run watch` (or `npm run compile`).
4. Press `F5` in VS Code to launch an Extension Development Host.
5. Run the command **Ren'Py Author: Open Panel**.
6. Use the panel/forms or commands to add dialogue, characters, images, and variables.

## Commands
- **Ren'Py Author: Open Panel** — Webview UI to add items.
- **Ren'Py Author: Insert Dialogue** — Quick input boxes.
- **Ren'Py Author: Add Character / Add Image / Add Variable** — Guided inserts.

## Diagnostics (basic)
- Warns on smart quotes and missing colon after `label` lines.

## Customize file mapping
If your file names differ, change the `mapFile` function in `src/extension.ts` and the map in `src/panel.ts`.

> This is intentionally simple: it *appends* to files. You can refine later to insert near labels, generate screens, and more.
