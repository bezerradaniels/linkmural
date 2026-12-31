import { CookieNotice } from "@/components/site/CookieNotice";
import { TagManager } from "@/components/site/TagManager";
import { onest } from "@/lib/fonts";

/**
 * Panel, login and marketing pages use the brand font (Onest).
 * Public pages (/[slug]) live outside this group so they only load the font
 * of their own style.
 */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${onest.variable} min-h-dvh font-sans`}>
      <TagManager />
      {children}
      <CookieNotice />
    </div>
  );
}
