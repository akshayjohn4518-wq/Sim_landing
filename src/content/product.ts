/**
 * Product screenshot manifest.
 *
 * DEMO: the images currently listed are illustrative screens rendered from
 * scripts/mockups/mockups.html (`npm run mockups`), styled after the app and
 * filled with the seeded Kirana Kart project. Replace them with real captures:
 * drop the file into /public/product/ and point `src` at it. Remove `src` to
 * fall back to the labelled placeholder frame.
 * See /public/product/README.md for the list of expected captures.
 */
export type ProductShotKey =
  | "board"
  | "kt"
  | "meetings"
  | "workspace"
  | "repository"
  | "chat"
  | "notifications"
  | "sandbox";

export type ProductShot = {
  key: ProductShotKey;
  /** Surface name, as used inside the product. */
  title: string;
  /** Alt text describing what the real screenshot shows. */
  alt: string;
  /** e.g. "/product/board.png" — leave undefined until a real capture exists. */
  src?: string;
  width?: number;
  height?: number;
};

export const productShots: Record<ProductShotKey, ProductShot> = {
  board: { key: "board", title: "The Board", alt: "The Board: a sprint board with tickets organised by status.", src: "/product/board.webp", width: 2880, height: 1800 },
  kt: { key: "kt", title: "Knowledge Transfer", alt: "A Knowledge Transfer session with project modules and notes.", src: "/product/kt.webp", width: 2880, height: 1800 },
  meetings: { key: "meetings", title: "Meetings", alt: "A project meeting in progress with participants and agenda.", src: "/product/meetings.webp", width: 2880, height: 1800 },
  workspace: { key: "workspace", title: "Workspace", alt: "The in-browser code workspace with a file tree and editor.", src: "/product/workspace.webp", width: 2880, height: 1800 },
  repository: { key: "repository", title: "Repository", alt: "A pull request view with commits and review comments.", src: "/product/repository.webp", width: 2880, height: 1800 },
  chat: { key: "chat", title: "Chat Center", alt: "The Chat Center with project conversations.", src: "/product/chat.webp", width: 2880, height: 1800 },
  notifications: { key: "notifications", title: "Notifications", alt: "The notifications feed listing project updates.", src: "/product/notifications.webp", width: 2880, height: 1800 },
  sandbox: { key: "sandbox", title: "Sandbox Runner", alt: "Sandbox check results for a submitted task.", src: "/product/sandbox.webp", width: 2880, height: 1800 },
};
