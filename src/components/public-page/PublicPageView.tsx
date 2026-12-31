import { buildModel } from "@/lib/public-actions";
import type { PublicPage } from "@/lib/public-page";
import { resolveTheme } from "@/lib/theme";
import { PageLayout } from "./PageLayout";
import { PageShell } from "./parts";

/** Renders a public page with its style and plan rules. */
export function PublicPageView({
  page,
  pageUrl,
  now,
  preview = false,
  embedded = false,
}: {
  page: PublicPage;
  pageUrl: string;
  now?: Date;
  preview?: boolean;
  /** Rendered inside another page: implies preview, no landmarks or h1. */
  embedded?: boolean;
}) {
  const theme = resolveTheme(page.style, page.theme, page.plan);
  const model = buildModel(page, now);
  return (
    <PageShell page={page} theme={theme} preview={preview || embedded}>
      <PageLayout
        page={page}
        model={model}
        theme={theme}
        pageUrl={pageUrl}
        preview={preview || embedded}
        embedded={embedded}
      />
    </PageShell>
  );
}
