# Product screenshots

**Current state: demo images.** The `.webp` files here are illustrative screens
rendered from `scripts/mockups/mockups.html` (`npm run mockups`). They are styled
after the app and use the seeded Kirana Kart project, but they are not real
captures. Replace them before a public launch. Removing a `src` in
`src/content/product.ts` falls back to a labelled placeholder frame.

## Expected captures

| Key | Surface | Suggested route in the app | Used in |
| --- | --- | --- | --- |
| `board` | The Board (sprints & tickets) | `/o/[org]/board` | Gallery 01, Workspace "Project management" |
| `kt` | Knowledge Transfer | `/o/[org]/kt/[key]` | Gallery 02, Workspace "Knowledge Transfer" |
| `meetings` | Meetings | `/o/[org]/meeting` | Gallery 03, Workspace "Meetings" |
| `repository` | Pull request / repository | `/o/[org]/pr/[number]` | Gallery 04, Workspace "Repository" |
| `sandbox` | Sandbox Runner results | ticket view after a run | Gallery 05, Workspace "Task execution" |
| `chat` | Chat Center | `/o/[org]/chat` | Gallery 06 |
| `workspace` | Code workspace (Monaco) | `/o/[org]/repo` | Workspace "Code workspace" |
| `notifications` | Notifications | `/o/[org]/notifications` | (spare) |

## Adding one

1. Capture at **2560×1600** (16:10) or larger, in PNG or WebP. Use seed data only, with no real names or emails.
2. Save it here, e.g. `public/product/board.png`.
3. In `src/content/product.ts`, set `src`, `width` and `height` for that key:

   ```ts
   board: { key: "board", title: "The Board", alt: "…", src: "/product/board.png", width: 2560, height: 1600 },
   ```

The frame switches to the real image automatically. Images are cropped from
the top-left (`object-position: top left`), so keep the important UI there.
