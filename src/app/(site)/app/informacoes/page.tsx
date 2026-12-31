import type { Metadata } from "next";
import { InfoForm } from "@/components/app/InfoForm";
import { toPreviewPage } from "@/lib/onboarding";
import { planInfo } from "@/lib/plans";
import { getPanelContext } from "@/lib/panel-data";
import { siteUrl } from "@/lib/redirect";

export const metadata: Metadata = {
  title: "Informações",
};

export default async function InformacoesPage() {
  const { page, plan } = await getPanelContext();
  const pageUrl = `${siteUrl()}/${page.slug}`;

  return (
    <InfoForm
      pageId={page.id}
      initialSlug={page.slug}
      initialBusinessName={page.business_name}
      initialKind={page.kind ?? ""}
      initialBio={page.bio ?? ""}
      initialWhatsapp={page.whatsapp ?? ""}
      initialPhone={page.phone ?? ""}
      initialEmail={page.email ?? ""}
      initialAddress={page.address ?? ""}
      initialCity={page.city ?? ""}
      initialHours={page.hours}
      initialAllowIndexing={page.allow_indexing}
      previewBase={toPreviewPage(page, undefined, plan)}
      pageUrl={pageUrl}
      canUseHours={planInfo(plan).openingHours}
    />
  );
}
