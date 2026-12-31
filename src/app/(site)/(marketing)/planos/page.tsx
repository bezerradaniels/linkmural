import type { Metadata } from "next";
import Link from "next/link";
import {
  BillingIntervalProvider,
  BillingRadio,
} from "@/components/marketing/BillingInterval";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { PlanPriceDisplay } from "@/components/marketing/PlanPrice";
import { SubscribeLink } from "@/components/marketing/SubscribeLink";
import { WaitlistButton } from "@/components/marketing/WaitlistButton";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ClosingBand,
  DataTable,
  FaqSection,
  H2,
  H3,
  LinkList,
  PageIntro,
  Section,
} from "@/components/site/blocks";
import { Icon, buttonClasses, cx } from "@/components/ui";
import { COMPARISONS, comparisonLabel } from "@/lib/comparisons";
import { NICHES } from "@/lib/niches";
import { PLAN_COPY } from "@/lib/plan-copy";
import { PLANS, SALE_PLANS, formatBrl } from "@/lib/plans";
import { appHref, siteUrl } from "@/lib/redirect";
import { buildFaqPageSchema, buildSoftwareApplicationSchema } from "@/lib/seo";
import { isBillingEnabled } from "@/lib/stripe";

// Whether billing is on depends on the environment at request time, not at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Planos",
  description:
    "Comece grátis sem cartão. Conheça os planos Grátis, Pro e Studio do linkmural, com 50% de desconto de lançamento.",
  alternates: { canonical: `${siteUrl()}/planos` },
};

const promo = PLANS.pro.promo;
const proList = PLANS.pro.listPrice;

const FAQS = [
  {
    q: "Preciso de cartão de crédito para começar?",
    a: `Não. O plano ${PLANS.free.label} não expira e não pede cartão. Você só informa um pagamento se decidir assinar o ${PLANS.pro.label} ou o ${PLANS.business.label}.`,
  },
  {
    q: "Como funciona o plano anual?",
    a: "Você paga uma vez por ano o valor mostrado em cada plano, e não todo mês. O preço por mês aparece só para facilitar a comparação.",
  },
  ...(promo && proList
    ? [
        {
          q: "O desconto de lançamento vale para sempre?",
          a: `Vale nos primeiros ${promo.months} meses da assinatura. Depois, o plano passa ao preço cheio, que aparece riscado em cada card. No ${PLANS.pro.label} mensal, por exemplo, ${formatBrl(proList.monthly)} por mês.`,
        },
      ]
    : []),
  {
    q: "Posso cancelar quando quiser?",
    a: `Sim, em um clique pelo painel e sem multa. Sua página continua no ar no plano ${PLANS.free.label}.`,
  },
];

const yes = (
  <Icon name="check" size={20} label="Incluído" className="text-ink" />
);
const no = (
  <>
    <span aria-hidden="true">–</span>
    <span className="sr-only">Não incluído</span>
  </>
);

const TABLE_ROWS = [
  ["Páginas", "1", "1", String(PLANS.business.maxPages)],
  ["Links", `Até ${PLANS.free.maxLinks}`, "Ilimitados", "Ilimitados"],
  ["Tamanhos de bloco", "Barra larga", "3 tamanhos", "3 tamanhos"],
  ["Logo, capa, fonte e cores", yes, yes, yes],
  ["WhatsApp, Pix, QR Code e Salvar contato", yes, yes, yes],
  ["Fundo com foto ou desenhos, efeito vidro", no, yes, yes],
  ["Selo “Feito com linkmural”", "Sempre aparece", "Pode tirar", "Pode tirar"],
  ["Métricas", "Total da página", "Por link", "Completas, com CSV"],
  ["Galeria, vídeo do YouTube e serviços", no, no, yes],
  ["Domínio próprio", no, no, yes],
];

export default function PlanosPage() {
  // Without Stripe keys in this environment the paid plans are still "coming soon" (waiting list).
  const billingEnabled = isBillingEnabled();
  const base = siteUrl();

  return (
    <MarketingChrome>
      <JsonLd data={buildSoftwareApplicationSchema(base)} />
      <JsonLd data={buildFaqPageSchema(FAQS)} />

      <PageIntro
        title="Planos simples para crescer com você"
        lead={
          billingEnabled
            ? `O ${PLANS.free.label} já coloca seu negócio no ar hoje. Quando precisar de mais, o ${PLANS.pro.label} e o ${PLANS.business.label} estão com desconto de lançamento.`
            : `O ${PLANS.free.label} já coloca seu negócio no ar hoje. O ${PLANS.pro.label} e o ${PLANS.business.label} chegam em breve, com desconto de lançamento. Entre na lista de espera.`
        }
        fofo={{
          pose: "pro",
          alt: "Fofo, o mascote do Linkmural, com uma coroa",
        }}
      />

      <Section>
        <BillingIntervalProvider>
          <BillingRadio
            note={
              promo
                ? `Preço de lançamento: ${promo.percentOff}% de desconto nos primeiros ${promo.months} meses.`
                : undefined
            }
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {SALE_PLANS.map((key) => {
              const info = PLANS[key];
              const copy = PLAN_COPY[key];
              const highlight = key === "pro";
              return (
                <article
                  key={key}
                  className={cx(
                    "flex flex-col gap-6 rounded-[28px] border bg-surface p-7 sm:p-8",
                    highlight
                      ? "border-ink shadow-[0_0_0_1px_var(--ink)]"
                      : "border-line",
                  )}
                >
                  <div className="flex flex-col gap-2">
                    <h2 className="flex items-baseline justify-between gap-3 text-body-lg font-semibold text-ink">
                      {info.label}
                      {key !== "free" && !billingEnabled && (
                        <span className="text-small font-medium text-ink-muted">
                          Em breve
                        </span>
                      )}
                    </h2>
                    <p className="text-body-lg text-ink-muted">
                      {copy.summary}
                    </p>
                  </div>

                  <PlanPriceDisplay plan={key} />

                  <ul className="flex flex-1 flex-col gap-3 border-t border-line pt-6">
                    {copy.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-body-lg text-ink"
                      >
                        <Icon
                          name="check"
                          size={20}
                          className="mt-[3px] shrink-0 text-ink"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {key === "free" ? (
                    <Link
                      href={appHref("/cadastro")}
                      className={buttonClasses({
                        variant: "outline",
                        size: "lg",
                        className: "w-full",
                      })}
                    >
                      Criar minha página grátis
                    </Link>
                  ) : billingEnabled ? (
                    <SubscribeLink
                      plan={key}
                      variant={highlight ? "primary" : "outline"}
                      size="lg"
                    />
                  ) : (
                    <WaitlistButton
                      plan={key}
                      label="Quero ser avisado"
                      source="planos"
                      variant={highlight ? "primary" : "outline"}
                      size="lg"
                    />
                  )}
                </article>
              );
            })}
          </div>
        </BillingIntervalProvider>
      </Section>

      <Section divider>
        <div className="flex max-w-2xl flex-col gap-5">
          <h2 className={H2}>O que muda entre os planos</h2>
          <p className="text-body-lg text-ink-muted">
            Todos os planos têm os 3 modelos, os 8 estilos e a página rápida no
            celular.
          </p>
        </div>
        <DataTable
          caption="Recursos de cada plano"
          head={[
            "Recurso",
            PLANS.free.label,
            PLANS.pro.label,
            PLANS.business.label,
          ]}
          rows={TABLE_ROWS}
          highlight={2}
          minWidth={680}
        />
      </Section>

      <FaqSection faqs={FAQS} />

      <Section tone="lilac-soft">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-6">
            <h2 className={H3}>Compare com outras ferramentas</h2>
            <LinkList
              columns={1}
              items={[
                ...COMPARISONS.map((c) => ({
                  href: `/comparar/${c.slug}`,
                  label: comparisonLabel(c),
                })),
                { href: "/comparar", label: "Ver o comparativo completo" },
              ]}
            />
          </div>
          <div className="flex flex-col gap-6">
            <h2 className={H3}>Exemplos para o seu ramo</h2>
            <LinkList
              columns={1}
              items={[
                ...NICHES.slice(0, 5).map((n) => ({
                  href: `/para/${n.slug}`,
                  label: `Link na bio para ${n.name}`,
                })),
                { href: "/para", label: "Todos os ramos" },
                {
                  href: "/ferramentas/gerador-de-utm",
                  label: "Gerador de UTM grátis",
                },
              ]}
            />
          </div>
        </div>
      </Section>

      <ClosingBand source="planos" />
    </MarketingChrome>
  );
}
