import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BRAND_PALETTE,
  LinkPagePreview,
} from "@/components/home/LinkPagePreview";
import { ModelExplorer } from "@/components/home/ModelExplorer";
import { PlanCards, type PlanCard } from "@/components/home/PlanCards";
import { SlugReserveForm } from "@/components/home/SlugReserveForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { ClosingBand, FaqSection, H2 } from "@/components/site/blocks";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Alert, Icon, buttonClasses } from "@/components/ui";
import type { IconName } from "@/components/ui/icons";
import { NICHES } from "@/lib/niches";
import { PLAN_COPY } from "@/lib/plan-copy";
import { PLANS, formatBrl, monthlyEquivalent } from "@/lib/plans";
import { siteUrl } from "@/lib/redirect";
import {
  buildFaqPageSchema,
  buildOrganizationSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo";
import { isBillingEnabled } from "@/lib/stripe";

const TITLE = "linkmural | Todos os seus links, num mural só";
const DESCRIPTION =
  "A página de links para empresas e profissionais: WhatsApp, agenda, cardápio, Pix e redes num endereço simples. Pronta em 3 minutos e grátis para começar.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: siteUrl() },
  openGraph: {
    title: TITLE,
    description:
      "Junte WhatsApp, agenda, cardápio, Pix e redes em linkmural.com/seunegocio. Pronto em 3 minutos.",
    url: siteUrl(),
    siteName: "linkmural",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "A página de links para empresas e profissionais. Pronta em 3 minutos.",
  },
};

const NOTICES: Record<string, { title: string; message: string }> = {
  reserva_expirada: {
    title: "Sua reserva expirou",
    message:
      "A reserva dura 30 minutos. Digite o endereço de novo para reservar.",
  },
  endereco_ocupado: {
    title: "Esse endereço foi ocupado",
    message:
      "Alguém registrou esse endereço antes de você concluir. Escolha outro nome abaixo.",
  },
  escolha_endereco: {
    title: "Escolha seu endereço primeiro",
    message:
      "Digite o nome do seu negócio abaixo. Depois você cria a conta em 1 toque.",
  },
  conta_excluida: {
    title: "Conta excluída",
    message:
      "Seus dados, página, links e imagens foram removidos permanentemente.",
  },
};

const FEATURES: {
  icon: IconName;
  tint: string;
  title: string;
  text: string;
}[] = [
  {
    icon: "chat",
    tint: "bg-accent-soft",
    title: "WhatsApp com mensagem pronta",
    text: "O cliente toca e a conversa já abre com o texto que você escolheu.",
  },
  {
    icon: "contact",
    tint: "bg-lilac-soft",
    title: "Salvar contato",
    text: "Telefone, e-mail e endereço vão direto para a agenda do celular.",
  },
  {
    icon: "payment",
    tint: "bg-peach-soft",
    title: "Pix com botão de copiar",
    text: "Cole sua chave e o cliente copia num toque, sem erro de digitação.",
  },
  {
    icon: "clock",
    tint: "bg-accent-soft",
    title: "Aberto agora",
    text: "Seu horário aparece no topo da página, sempre certo para o dia.",
  },
  {
    icon: "link",
    tint: "bg-lilac-soft",
    title: "Links que se reconhecem",
    text: "Cole o endereço do Instagram, iFood ou da agenda e o ícone certo entra sozinho.",
  },
  {
    icon: "qr",
    tint: "bg-peach-soft",
    title: "QR Code para imprimir",
    text: "Coloque no balcão, no cardápio ou na embalagem e leve o cliente até a página.",
  },
  {
    icon: "chart",
    tint: "bg-accent-soft",
    title: "Cliques sem dados pessoais",
    text: "Veja quantas pessoas tocaram em cada botão, sem guardar quem visitou.",
  },
  {
    icon: "smartphone",
    tint: "bg-lilac-soft",
    title: "Tudo pelo celular",
    text: "Troque um link, o horário ou a foto em segundos, de onde estiver.",
  },
];

const STEPS = [
  {
    title: "Escolha o endereço",
    text: "Digite o nome do seu negócio e reserve linkmural.com/seunegocio.",
  },
  {
    title: "Adicione seus links",
    text: "WhatsApp, agenda, cardápio, Pix e redes. O mais importante vai para o topo.",
  },
  {
    title: "Compartilhe",
    text: "Coloque na bio do Instagram e no TikTok, ou imprima o QR Code.",
  },
];

const WEEK = [
  { day: "Seg", value: 132 },
  { day: "Ter", value: 148 },
  { day: "Qua", value: 121 },
  { day: "Qui", value: 176 },
  { day: "Sex", value: 238 },
  { day: "Sáb", value: 291 },
  { day: "Dom", value: 178 },
];

const TOP_LINKS: { icon: IconName; label: string; value: number }[] = [
  { icon: "chat", label: "Pedir pelo WhatsApp", value: 412 },
  { icon: "menu", label: "Cardápio da semana", value: 268 },
  { icon: "map", label: "Como chegar", value: 131 },
];

const FAQS = [
  {
    q: "Precisa de cartão de crédito para criar minha página?",
    a: "Não. O plano Grátis não expira e já inclui até 5 links, logo, capa, fotos gratuitas, WhatsApp, Pix e QR Code.",
  },
  {
    q: `Qual a diferença entre ${PLANS.free.label}, ${PLANS.pro.label} e ${PLANS.business.label}?`,
    a: `O ${PLANS.free.label} entrega sua página pronta com até 5 links. O ${PLANS.pro.label} libera links ilimitados, fontes e cores do seu jeito, cliques por link e tira o selo do Linkmural. O ${PLANS.business.label} inclui até 3 páginas, galeria em carrossel, vídeo do YouTube, cards de serviços e domínio próprio.`,
  },
  {
    q: "Funciona bem no celular?",
    a: "Sim. A página abre leve em qualquer conexão móvel, com botões grandes para o toque e leitura confortável em telas pequenas.",
  },
  {
    q: "Vocês guardam dados de quem visita a minha página?",
    a: "Não guardamos IP nem dados pessoais dos visitantes. Contamos visitas e cliques só com a origem, o país e o tipo de aparelho.",
  },
  {
    q: "Posso cancelar um plano pago quando quiser?",
    a: "Sim, em um clique pelo painel e sem multa. Sua página continua no ar no plano Grátis.",
  },
];

function planPrices(plan: "pro" | "business"): PlanCard["price"] {
  const info = PLANS[plan];
  return {
    year: {
      perMonth: formatBrl(monthlyEquivalent(info.price.yearly)),
      note: `${formatBrl(info.price.yearly)} por ano`,
      list: info.listPrice ? formatBrl(info.listPrice.yearly) : undefined,
    },
    month: {
      perMonth: formatBrl(info.price.monthly),
      note: "cobrado todo mês",
      list: info.listPrice ? formatBrl(info.listPrice.monthly) : undefined,
    },
  };
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; ref?: string }>;
}) {
  const params = await searchParams;
  const notice = params.aviso ? NOTICES[params.aviso] : undefined;
  const referralSlug = params.ref?.slice(0, 40) || undefined;
  const billingEnabled = isBillingEnabled();
  const base = siteUrl();

  const promo = PLANS.pro.promo;
  const plans: PlanCard[] = [
    {
      id: "free",
      name: PLANS.free.label,
      ...PLAN_COPY.free,
      price: null,
      cta: "Criar conta grátis",
    },
    {
      id: "pro",
      name: PLANS.pro.label,
      ...PLAN_COPY.pro,
      price: planPrices("pro"),
      cta: billingEnabled ? `Assinar ${PLANS.pro.label}` : "Criar conta grátis",
      highlight: true,
    },
    {
      id: "business",
      name: PLANS.business.label,
      ...PLAN_COPY.business,
      price: planPrices("business"),
      cta: billingEnabled
        ? `Assinar ${PLANS.business.label}`
        : "Criar conta grátis",
    },
  ];

  const weekMax = Math.max(...WEEK.map((d) => d.value));
  const weekTotal = WEEK.reduce((sum, d) => sum + d.value, 0);
  const linkMax = TOP_LINKS[0].value;

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildOrganizationSchema(base)} />
      <JsonLd data={buildSoftwareApplicationSchema(base)} />
      <JsonLd data={buildFaqPageSchema(FAQS)} />

      <SiteHeader variant="home" />

      <main className="flex flex-1 flex-col">
        {/* Hero: Fofo on butter, headline, address field and a live page. */}
        <section className="relative overflow-hidden bg-butter pt-28 sm:pt-36">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 text-center sm:px-8">
            <h1 className="font-display text-[clamp(2.9rem,8.2vw,6.5rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance text-ink">
              Todos os seus links. Num mural só.
            </h1>
            <p className="mt-6 max-w-[46ch] text-body-lg text-ink-muted sm:text-title sm:font-normal">
              A página do seu negócio com WhatsApp, agenda, cardápio, Pix e
              redes num endereço simples.
            </p>

            {notice && (
              <div className="mt-8 w-full max-w-xl text-left">
                <Alert tone="warning" title={notice.title}>
                  {notice.message}
                </Alert>
              </div>
            )}

            <SlugReserveForm
              referralSlug={referralSlug}
              tone="butter"
              align="center"
              className="mt-8 sm:mt-10"
            />
          </div>

          <div
            className="relative mx-auto mt-10 h-[380px] w-full max-w-6xl sm:mt-14 sm:h-[470px]"
            aria-hidden="true"
          >
            <LinkPagePreview
              palette={BRAND_PALETTE}
              template="balcao"
              animate
              className="absolute top-0 left-1/2 h-[640px] w-[270px] -translate-x-1/2 sm:w-[310px]"
            />

            <div className="absolute top-20 right-[calc(50%+205px)] hidden w-[270px] flex-col gap-3 rounded-[20px] border border-line bg-surface p-5 text-left lg:flex">
              <span className="text-small text-ink-muted">
                Bio do Instagram
              </span>
              <div className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent-soft text-body-lg font-semibold">
                  PD
                </span>
                <span className="flex flex-col">
                  <span className="text-body-lg font-semibold">
                    padariadoze
                  </span>
                  <span className="text-small text-ink-muted">
                    Pão quentinho às 7h
                  </span>
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-body-lg font-semibold text-accent-text">
                <Icon name="link" size={18} />
                linkmural.com/padariadoze
              </span>
            </div>

            <Image
              src="/mascote/fofo-ola.svg"
              alt=""
              width={210}
              height={216}
              priority
              className="absolute top-40 left-[calc(50%+44px)] h-[150px] w-auto animate-float select-none sm:-top-4 sm:left-[calc(50%+176px)] sm:h-[300px]"
            />
          </div>
        </section>

        {/* Features: sticky intro + editorial list. */}
        <section id="recursos" className="scroll-mt-16 bg-paper">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <div className="flex flex-col gap-8 lg:sticky lg:top-28 lg:self-start">
              <div className="flex flex-col gap-5">
                <h2 className={H2}>Tudo o que o cliente procura, num toque</h2>
                <p className="max-w-[46ch] text-body-lg text-ink-muted">
                  Monte a página com os botões que o seu negócio usa de verdade.
                  O mais importante fica no topo, em azul. Os outros vêm logo
                  abaixo, na ordem que você quiser.
                </p>
              </div>

              <div
                aria-hidden="true"
                className="flex flex-col gap-2.5 rounded-[28px] border border-line bg-surface p-5"
              >
                {[
                  ["Pedir pelo WhatsApp", "bg-accent", "w-full"],
                  ["Cardápio da semana", "bg-lilac", "w-[82%]"],
                  ["Como chegar", "bg-peach", "w-[64%]"],
                ].map(([label, color, width], i) => (
                  <span
                    key={label}
                    style={{ animationDelay: `${i * 80}ms` }}
                    className={`flex min-h-12 origin-left animate-grow-x items-center rounded-[14px] px-4 text-body-lg font-semibold text-ink ${color} ${width}`}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <li
                  key={f.title}
                  className="flex gap-4 border-t border-line py-7"
                >
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-[14px] text-ink ${f.tint}`}
                  >
                    <Icon name={f.icon} size={22} />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-body-lg font-semibold text-ink">
                      {f.title}
                    </h3>
                    <p className="text-body-lg text-ink-muted">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Models × styles: ink band with a live preview. */}
        <section id="modelos" className="scroll-mt-16 bg-ink text-paper">
          <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
            <ModelExplorer>
              <h2 className={`${H2} text-paper`}>
                Três modelos e oito estilos para a cara do seu negócio
              </h2>
              <p className="max-w-[50ch] text-body-lg text-paper/70">
                Escolha agora e troque quando quiser. Seus links continuam no
                lugar.
              </p>
            </ModelExplorer>
          </div>
        </section>

        {/* Three real steps. */}
        <section className="bg-paper">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 py-20 sm:px-8 sm:py-28">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <h2 className={`${H2} max-w-xl`}>
                Sua página no ar em menos de 3 minutos
              </h2>
              <Link
                href="/cadastro"
                className={buttonClasses({ variant: "primary", size: "lg" })}
              >
                Começar agora
                <Icon name="arrow" size={18} />
              </Link>
            </div>

            <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li
                  key={step.title}
                  className="flex flex-col gap-6 rounded-[28px] border border-line bg-surface p-6 sm:p-7"
                >
                  <div
                    aria-hidden="true"
                    className={`grid h-40 place-items-center rounded-[20px] px-5 ${
                      ["bg-butter", "bg-accent-soft", "bg-lilac-soft"][i]
                    }`}
                  >
                    {i === 0 && (
                      <span className="flex min-h-12 w-full max-w-[250px] items-center gap-2 rounded-pill border border-line-strong bg-surface px-4 text-small font-medium">
                        <span className="text-ink-muted">linkmural.com/</span>
                        <span className="flex-1 truncate text-ink">
                          padariadoze
                        </span>
                        <Icon
                          name="check"
                          size={18}
                          className="text-positive"
                        />
                      </span>
                    )}
                    {i === 1 && (
                      <span className="flex w-full max-w-[220px] flex-col gap-2 rounded-[18px] border border-line bg-surface p-3.5">
                        <span className="h-3.5 w-full rounded-pill bg-accent" />
                        <span className="h-3.5 w-[76%] rounded-pill bg-lilac" />
                        <span className="h-3.5 w-[52%] rounded-pill bg-peach" />
                      </span>
                    )}
                    {i === 2 && (
                      <span className="flex items-center gap-4">
                        <span className="grid size-20 place-items-center rounded-[18px] border border-line bg-surface">
                          <Icon name="qr" size={44} />
                        </span>
                        <span className="grid size-12 place-items-center rounded-full bg-surface">
                          <Icon name="share" size={22} />
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="flex items-center gap-3 text-body-lg font-semibold text-ink">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-small font-semibold text-paper tabular-nums">
                        {i + 1}
                      </span>
                      {step.title}
                    </h3>
                    <p className="text-body-lg text-ink-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Metrics: an example report next to the promise. */}
        <section className="border-y border-line bg-surface">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:gap-20">
            <div className="flex flex-col gap-5 lg:order-2">
              <h2 className={H2}>Saiba o que traz cliente até você</h2>
              <p className="max-w-[46ch] text-body-lg text-ink-muted">
                Acompanhe as visitas da semana e quais botões recebem mais
                toques. Não guardamos IP nem dados pessoais de quem visita.
              </p>
            </div>

            <figure className="flex flex-col gap-7 rounded-[28px] border border-line bg-paper p-6 sm:p-8 lg:order-1">
              <figcaption className="flex flex-col gap-1">
                <span className="text-small text-ink-muted">
                  Exemplo: Padaria Doze, últimos 7 dias
                </span>
                <span className="font-display text-[clamp(2rem,4.2vw,2.5rem)] leading-[1.1] font-bold tracking-[-0.03em] tabular-nums">
                  {weekTotal.toLocaleString("pt-BR")} visitas
                </span>
              </figcaption>

              <div
                className="grid h-40 grid-cols-7 items-end gap-2 sm:gap-3"
                role="img"
                aria-label={`Visitas por dia: ${WEEK.map((d) => `${d.day} ${d.value}`).join(", ")}`}
              >
                {WEEK.map((d) => (
                  <span
                    key={d.day}
                    className="flex h-full flex-col items-center justify-end gap-2"
                  >
                    <span
                      className="w-full rounded-t-[8px] rounded-b-[4px] bg-accent"
                      style={{ height: `${(d.value / weekMax) * 100}%` }}
                    />
                    <span className="text-small text-ink-muted">{d.day}</span>
                  </span>
                ))}
              </div>

              <ul className="flex flex-col divide-y divide-line border-t border-line">
                {TOP_LINKS.map((l) => (
                  <li key={l.label} className="flex items-center gap-3 py-3">
                    <Icon name={l.icon} size={20} className="shrink-0" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <span className="text-body-lg font-medium">
                        {l.label}
                      </span>
                      <span className="h-1.5 rounded-pill bg-line">
                        <span
                          className="block h-full rounded-pill bg-ink"
                          style={{ width: `${(l.value / linkMax) * 100}%` }}
                        />
                      </span>
                    </span>
                    <span className="w-12 text-right text-body-lg font-semibold tabular-nums">
                      {l.value}
                    </span>
                  </li>
                ))}
              </ul>
            </figure>
          </div>
        </section>

        {/* Niches: internal links to /para pages. */}
        <section className="bg-lilac-soft">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-20 sm:px-8 sm:py-24">
            <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
              <div className="flex max-w-xl flex-col gap-5">
                <h2 className={H2}>Feito para quem atende cliente todo dia</h2>
                <p className="text-body-lg text-ink-muted">
                  Veja exemplos de página e de links para o seu ramo.
                </p>
              </div>
              <Link
                href="/para"
                className="inline-flex min-h-11 items-center gap-1.5 text-body-lg font-semibold text-accent-text underline-offset-4 hover:underline"
              >
                Ver todos os ramos
                <Icon name="arrow" size={18} />
              </Link>
            </div>

            <ul className="grid grid-cols-1 gap-x-8 border-t border-ink/10 sm:grid-cols-2 lg:grid-cols-4">
              {NICHES.map((n) => (
                <li key={n.slug} className="border-b border-ink/10">
                  <Link
                    href={`/para/${n.slug}`}
                    className="group flex min-h-14 items-center justify-between gap-3 text-body-lg font-medium text-ink"
                  >
                    {n.name}
                    <Icon
                      name="arrow"
                      size={18}
                      className="shrink-0 text-ink-muted transition-transform duration-(--duration-base) ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Plans. */}
        <section id="planos" className="scroll-mt-16 bg-paper">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-20 sm:px-8 sm:py-28">
            <div className="flex max-w-2xl flex-col gap-5">
              <h2 className={H2}>
                Comece grátis. Mude de plano quando quiser.
              </h2>
              <p className="text-body-lg text-ink-muted">
                Sem fidelidade: cancele em um clique e sua página continua no ar
                no {PLANS.free.label}.
              </p>
            </div>

            <PlanCards
              plans={plans}
              promoNote={
                promo
                  ? `Preço de lançamento: ${promo.percentOff}% de desconto nos primeiros ${promo.months} meses.`
                  : undefined
              }
            />

            <Link
              href="/planos"
              className="inline-flex min-h-11 w-fit items-center gap-1.5 text-body-lg font-semibold text-accent-text underline-offset-4 hover:underline"
            >
              Comparar os planos em detalhe
              <Icon name="arrow" size={18} />
            </Link>
          </div>
        </section>

        <FaqSection faqs={FAQS} />

        <ClosingBand referralSlug={referralSlug} />
      </main>

      <SiteFooter />
    </div>
  );
}
