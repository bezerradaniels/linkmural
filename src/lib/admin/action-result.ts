export type AdminResult =
  | {
      ok: true;
      /** The action worked, but something around it did not. */
      warning?: string;
      /** Reports closed together with the action, so it can be undone. */
      reportIds?: string[];
    }
  | { ok: false; error: string };
