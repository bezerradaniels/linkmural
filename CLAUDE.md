# Linkmural

Página de links para negócios e profissionais (linkmural.com/<endereco>). Mobile first, um layout com 8 estilos, planos Grátis / Pro.

Leia antes de começar qualquer tarefa:
- `docs/HANDOFF.md`: especificação completa (rotas, dados, planos, telas, cobrança, deploy).
- `docs/ROADMAP.md`: fases em ordem, com critérios de pronto. Trabalhe **uma fase por vez** e marque os itens concluídos.
- `design/`: manual da marca em código. Tokens, classes `lm-*`, estilos, ícones e prévias dos componentes. A marca atual é a v2 (`design/brand-book.md`).

## Stack
- Next.js (App Router, TypeScript strict, Server Components por padrão) + Tailwind CSS
- Supabase: Auth (link mágico + Google), Postgres com RLS, Storage (`media`); cliente via `@supabase/ssr`
- Stripe Checkout + Portal do Cliente + webhook
- Resend para e-mails; `simple-icons` para logos de redes; `qrcode` para QR
- Hospedagem: Hostinger (app Node.js ligado ao GitHub, deploy da branch `main`), Cloudflare na frente

## Comandos
```bash
npm run dev          # localhost:3000
npm run lint && npm run typecheck && npm test   # rodar antes de todo commit
npm run build        # o mesmo build da Hostinger
supabase db push     # aplica supabase/migrations no projeto ligado
supabase gen types typescript --linked > src/lib/supabase/types.ts
```

## Regras do projeto
- **Interface em português do Brasil.** Código, nomes de arquivos e commits em inglês.
- **Segurança no banco:** toda tabela com RLS. Limites de plano já são conferidos por gatilhos (`plan_limit_links`, `plan_limit_pages`, `plan_required_business`). Trate esses erros na tela com mensagens amigáveis. Nunca confie só na interface.
- `SUPABASE_SERVICE_ROLE_KEY` só em código de servidor (`server-only`): webhooks, registro de cliques, reserva de endereço, admin.
- Nunca gravar IP nem user agent completo de visitantes (LGPD). Cliques guardam só origem, país, tipo de aparelho.
- Mudança de banco = nova migração em `supabase/migrations/` (nunca editar uma já aplicada). Depois, regenerar os tipos.
- **Design:** usar os tokens de `design/tokens.json` (variáveis CSS + Tailwind) e o comportamento das classes de `design/bundle.css`. Nada de cores soltas no painel. Na página pública, as cores vêm do estilo (`design/styles.json`).
- **Marca v2 (dez/2026):** azul `accent` (`#38BDF8`) + neutros + pastéis, fonte **Onest**, logo do Muralzinho 3D em `design/assets/logos/v2/`. Detalhes em `design/brand-book.md`.
- `accent` é preenchimento (selos, ícones, gráficos), nunca cor de texto em fundo claro. Botões (dez/2026): sempre `Button`/`buttonClasses()`, em formato de tecla (fundo `*-soft`, texto escuro da mesma cor, borda inferior `*-edge`); `primary` azul, `success` verde para adicionar e salvar, `danger` vermelho. `dark` preto só na Prévia. Opções selecionáveis (chips, amostras, períodos) usam `optionClasses()`: branco, e verde quando escolhido. Link em texto usa `accent-text`.
- Os tokens `lime`, `on-lime`, `lime-soft` e `lime-strong` são nomes antigos: no código, migrar para `accent`, `on-accent`, `accent-soft` e `accent-strong` (aliases temporários em `tokens.json`).
- Área de toque mínima de 44px, foco visível, `prefers-reduced-motion` respeitado.
- Ícones: `si:<slug>` = logo oficial (Simple Icons), `lm:<nome>` = traço da marca (`design/lm-icons.json`). Não redesenhar logos de outras marcas.
- A página pública precisa ser rápida: Server Component, sem JS desnecessário, cache por tag e revalidação ao salvar. Meta: Lighthouse mobile ≥ 90.
- Commits pequenos, um assunto por commit. Não fazer push direto em `main` sem o build passar.
- Nunca commitar `.env*` (só `.env.example`).

## Ajustes ao handoff (o código vence o documento)
- **Reforma de dez/2026:** só há 2 planos (`src/lib/plans.ts`; o valor `business` do banco é lido como Pro por `toPlan()`), um layout de página (`src/components/public-page/PageLayout.tsx`) e 5 estilos prontos de card (`CARD_STYLES`, Pro). Não existem mais editor visual, modelos Balcão/Mosaico/Cartão nem tamanhos de bloco; as colunas `pages.template` e `links.size` ficaram sem uso.
- **Topo da página pública (dez/2026):** não há mais barra fixa embaixo. Compartilhar, QR Code e "Salvar contato" ficam no painel do botão de compartilhar (`ShareSheet`); WhatsApp (Pro) fica no topo; redes, Ligar e Como chegar viram ícones sob a bio (`IconRow`). As redes ficam em `pages.actions.socials` (`src/lib/socials.ts`), em todos os planos e fora do limite de links. Quem grava `pages.actions` usa `mergeActions()` para não apagar o resto.
- **Sem link em destaque (dez/2026):** todos os links ficam na lista, na ordem do usuário; a coluna `links.featured` ficou sem uso. No painel, a prévia de telas menores abre por um botão fixo que vem com o `PhonePreview`.
- **Padrões da varredura (dez/2026):** o GTM só entra no grupo `(site)` (`src/components/site/TagManager.tsx`); as páginas dos clientes não carregam rastreamento de terceiros. Logo e capa só se editam em Aparência. As telas se chamam "Links" e "Aparência" no menu, no título e na aba. Convite para o plano pago: `ProLink` ("Conhecer o Pro"). Com a cobrança desligada, o Pro aparece como "Em breve" e "Quero ser avisado". Campos usam `Input`/`Textarea` (`fieldClasses`); cartões do painel têm raio de 16px. `/recuperar-senha` redireciona para `/entrar`.
- **Consentimento de cookies (dez/2026):** o GTM e os eventos de `trackGaEvent()` só funcionam depois do aceite no `CookieNotice` (`src/lib/consent.ts`, cookie `lm_consent`, 180 dias). Mudou finalidade ou fornecedor: subir `CONSENT_VERSION`. O rascunho da nova política está em `docs/legal/` (só no computador do dono; o repositório é público) e entra no ar junto com o aviso, depois da revisão jurídica.
- As regras do que cada plano mostra na página pública ficam em `buildModel()` e `resolveTheme()`, e são conferidas de novo nas ações do servidor.
- Next.js 16: o antigo `middleware.ts` se chama `src/proxy.ts` (função `proxy`). Onde o HANDOFF diz `middleware.ts`, use `src/proxy.ts`.
- Clientes do Supabase ficam em `src/utils/supabase/{client,server,proxy}.ts` (não em `src/lib/supabase/`). O `admin.ts` (service role, `server-only`) e o `types.ts` entram na mesma pasta.
- A chave pública do Supabase é `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (não `ANON_KEY`).
- Build usa `next build --webpack` e `next.config.mjs` por compatibilidade com a glibc da Hostinger.

## Ambientes e publicação
- `develop` → https://beta.linkmural.com (homologação). `main` → https://linkmural.com (produção). A Hostinger faz o build sozinha a cada push.
- Fluxo: trabalhar na `develop`, conferir no beta e só então juntar na `main` (fast-forward).
- **Painel em subdomínio:** com `NEXT_PUBLIC_APP_URL` definida, login, cadastro, `/app`, `/onboarding` e `/admin` respondem em `app.linkmural.com` (beta: `app-beta.linkmural.com`). É o mesmo app Next: o subdomínio é um domínio estacionado (alias) do mesmo site na Hostinger, e `src/lib/panel-host.ts` + `src/proxy.ts` mandam cada rota para o domínio certo. Sem a variável, tudo fica em um domínio só.
- Links do site para o painel usam `appHref()`, do painel para o site usam `siteHref()`, e URLs absolutas do painel usam `appUrl()` (`src/lib/redirect.ts`). Cookies lidos nos dois domínios levam `domain: cookieDomain()`. Rota nova do painel entra em `PANEL_PREFIXES`.
- As variáveis de cada site ficam na Hostinger (app Node.js). `NEXT_PUBLIC_*` só valem depois de um build novo.
- Supabase separado por ambiente: produção usa `araffhwlwiznmwilpxao`; beta e `.env.local` usam **Beta Linkmural** (`ctmhsvmbwwfkucpqaggt`). Configurações de Auth (Redirect URLs, provedores, modelos de e-mail) precisam ser feitas nos dois. O servidor MCP `supabase` do projeto aponta para a produção.
