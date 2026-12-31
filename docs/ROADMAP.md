# Roadmap de implementação

> **Atualização de dez/2026:** este documento é anterior à reforma da edição da página. Valem 2 planos (Grátis e Pro), um layout único com 8 estilos e 5 estilos de card. O plano Negócios/Studio, o editor visual, os 3 modelos e os tamanhos de bloco foram descontinuados. Limites em `src/lib/plans.ts`.

Uma fase por vez. Antes de cada fase, leia as seções indicadas do `docs/HANDOFF.md`. Ao terminar, marque os itens, rode a definição de pronto (§17) e faça commit.

Datas do plano: início em 23/11, beta fechado (só Grátis) em 20/12, lançamento com planos pagos em 18/01. A ordem das fases foi revista em 20/11: o MVP de lançamento (Fase 4) vem antes da cobrança (Fase 8).

---

## Fase 0 · Fundação (§2, §3, §5, §6, §15)
- [x] Criar o app Next.js na raiz do repositório: TypeScript strict, Tailwind, `src/`, ESLint, Prettier, Vitest, Playwright, scripts `typecheck` e `test`.
- [x] `src/styles/tokens.css` com os tokens de `design/tokens.json` (claro e escuro) e `@theme` do Tailwind; fontes Unbounded e Inter.
- [x] Clientes do Supabase (`server.ts`, `client.ts`, `admin.ts` com `server-only`) e `middleware.ts` com sessão e proteção de `/app`, `/onboarding` e `/admin`. (Em `src/utils/supabase/` e `src/proxy.ts`, padrão do Next 16.)
- [x] Ligar o Supabase CLI ao projeto, aplicar `supabase/migrations` e gerar `types.ts`. (Aplicada pelo MCP do Supabase em 20/11; o CLI ainda não está instalado.)
- [x] Login: `/entrar` com link mágico e Google; `/auth/callback`; sair. (Google testado em produção em 20/11; link por e-mail depende do SMTP do Resend para chegar a quem não é da equipe, ver Fase 4 · A.)
- [x] Componentes base do MVP em `src/components/ui`: Button, Input (com prefixo `linkmural.com/`), Switch, Checkbox, Badge, Chip, Segmented, Avatar, Alert, Toast, Skeleton, Progress, EmptyState, Dialog.
- [x] Página `/dev/ui` (só em desenvolvimento) mostrando todos os componentes.
- [x] Deploy na Hostinger com uma página "olá" em linkmural.com e homologação em `beta.linkmural.com`. (20/11: `main` → linkmural.com e `develop` → beta.linkmural.com, ambos com build automático.)

**Pronto quando:** dá para entrar com Google e com e-mail em produção, e o build da Hostinger sai sozinho a cada push.

## Fase 1 · Página pública (§7, §8)
- [x] `src/lib/styles.ts` (de `design/styles.json`) e `src/lib/theme.ts` com `resolveTheme(style, theme, plan)` e testes de contraste.
- [x] `src/lib/icons.ts` (Simple Icons sob demanda + `lm-icons`) e `src/lib/link-detect.ts` com testes para cada domínio de `design/link-icons.json` e para chaves Pix.
- [x] Modelos Balcão, Mosaico e Cartão, com o LinkCard em 3 tamanhos e 4 preenchimentos e o link em destaque com alfinete.
- [x] Cabeçalho com status calculado de `hours`, barra de ações (WhatsApp, Salvar contato `.vcf`, Compartilhar, QR) e rodapé com "Feito com linkmural" e Denunciar.
- [x] `/l/[linkId]` (clique + redirecionamento), `/api/v` (visita), `/api/report`; filtro de bots e prefetch.
- [x] Metadados, imagem OG e 404 próprio. Cache por tag e `revalidateTag`.
- [x] Página de exemplo via seed (`studioforca`) para conferir os 3 modelos × 8 estilos.

**Feito em 20/11:** Lighthouse mobile no beta entre 94 e 100 em desempenho e 100 em acessibilidade, boas práticas e SEO; FCP 1,0 s. Visitas, cliques, WhatsApp, contato e QR gravados em `click_events` sem IP nem user agent; robôs e pré-carregamentos ignorados. Fora do escopo por ora: chips de horário do Balcão (Fase 6) e abas do Mosaico.

**Pronto quando:** `/studioforca` abre em menos de 1s no 4G simulado, com Lighthouse mobile ≥ 90, e os cliques aparecem em `click_events` sem IP.

## Fase 2 · Onboarding (§9)
- [x] Landing com o campo de endereço, `/api/slug/check` (disponível, sugestões, reserva de 30 min).
- [x] 7 passos com progresso, rascunho salvo a cada passo e retomada.
- [x] Tela de sucesso: link, copiar, QR para baixar e guia "colocar na bio".
- [x] Eventos de analytics dos passos.
- [x] Teste Playwright: da landing à página publicada.

**Pronto quando:** uma pessoa nova publica a página no celular em menos de 3 minutos.

## Fase 3 · Painel do cliente (§10)
- [x] Layout: sidebar no desktop e tab bar no celular.
- [x] Início (checklist e números de 7 dias).
- [x] Página: editor de links com IconPicker, reconhecimento automático, ordenar arrastando, ativar e destacar. Aviso de limite traduzido de `plan_limit_links`.
- [x] Aparência com prévia ao vivo e controles Pro+ com cadeado.
- [x] Informações (dados, horários, upload de avatar e capa com redimensionamento, troca de endereço).
- [x] Métricas (total no Grátis; gráfico diário já preparado para o Pro).
- [x] E-mail "Sua página está no ar".

**Pronto quando:** dá para manter a página só pelo celular. → **Abrir o beta fechado (10 a 20 negócios).**

## Fase 4 · Lançamento do MVP (plano em `docs/FASE-4-MVP.md`)
Substitui a antiga Fase 4 (Cobrança), que passou para a Fase 8. Tudo no plano Grátis; os planos pagos aparecem como "em breve", com lista de espera.

**Antes do primeiro convite**
- [ ] **A · E-mail de verdade:** domínio `linkmural.com` verificado no Resend (SPF, DKIM, DMARC) ✔ (confirmado em 21/11), SMTP do Resend no Supabase Auth, modelos em português e `RESEND_API_KEY` / `EMAIL_FROM` nos dois sites. Falta conferir o cadastro por e-mail com um endereço de fora da equipe. (O envio de "Sua página está no ar" já está no código.)
- [x] **B · Admin MVP:** Dashboard (contas, páginas, funil do onboarding), Empresas (busca, suspender e reativar) e Moderação (bloquear página, sinalizar link, descartar denúncia), com registro em `admin_actions` e cache revalidado.
- [x] Marcar a conta admin (`profiles.role = 'admin'`) em produção (`daniel.ddsb@gmail.com`, conferido em 21/11).
- [x] **C · Segurança:** cabeçalhos HTTP (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors` no painel e no admin), Google Safe Browsing ao salvar link (com `GOOGLE_SAFE_BROWSING_KEY`), aviso "Esta página está indisponível" para página bloqueada, reserva de endereço sem corrida, troca de endereço respeitando reservas e Toast acima da barra de abas.
- [x] **G · Conta e LGPD:** tela Minha conta e exclusão de conta (confirmando o endereço; apaga arquivos do `media` e o usuário).
- [ ] Revisão jurídica dos Termos e da Política de Privacidade (as páginas já existem).

**Primeira semana do beta**
- [x] **E · Aquisição:** landing completa, página `/planos` com "Quero ser avisado", tabela `waitlist`, origem de indicação (`?ref=`) gravada no onboarding, `sitemap.xml`, `robots.txt` e imagem de compartilhamento.
- [x] **H · Suporte:** tela Ajuda no painel e "Enviar sugestão" (tabela `feedback`, visível no admin).
- [x] Analytics: contêiner do GTM e eventos do GA4 (`docs/gtm/`).

**Logo depois**
- [x] **I · Supabase separado para o beta e os testes e2e:** projeto **Beta Linkmural** (`ctmhsvmbwwfkucpqaggt`, `sa-east-1`) criado em 21/11 com todas as 9 migrações aplicadas; variáveis atualizadas em `beta.linkmural.com` (build concluído) e no `.env.local`.
- [x] **Limite de requisições** em `/api/v`, `/l/*`, `/api/slug/check`, `/api/report` e `/api/waitlist` (`src/lib/rate-limit.ts`, janela fixa em memória sem persistir IP; pode ser complementado pela Cloudflare depois).
- [ ] **D · Cloudflare na frente:** proxy, cache do HTML das páginas públicas, bypass em `/app`, `/admin`, `/api`, `/auth`, `/onboarding` e país do visitante nas métricas.
- [x] **F · E-mails automáticos essenciais:** "Sua página está quase pronta" (1 h e 24 h) e "Coloque seu link na bio" (dia seguinte), via `pg_cron` + Edge Function + Resend. (Em produção desde 21/11: migração `email_logs`, função `send-lifecycle-emails` publicada com `--no-verify-jwt` e job `lifecycle-emails` do `pg_cron` a cada 15 minutos, das 8h às 21h de Brasília, com a URL e o segredo no Vault. A função aceita `?dry_run=1` para contar quem receberia sem enviar nada. Sem opção de descadastro nos e-mails ainda.)

**Pronto quando:** um negócio de fora se cadastra pelo Google ou por e-mail, publica a página e recebe o e-mail; o admin vê as contas e o funil, suspende uma conta e resolve uma denúncia; os planos pagos aparecem como "em breve"; e os 10 primeiros negócios convidados estão no ar.

## Fase 5 · Pro (§7.3, §10)
Liberado primeiro para quem estiver na lista de espera.
- [x] Personalização completa liberada (fonte, paleta personalizada, tamanho, preenchimento, cantos), além de remover a marca.
- [x] Métricas por link e por período (7, 30 e 90 dias, ranking de cliques por link e ações de contato/QR).

## Fase 6 · Negócios (§13)
- [ ] Até 3 páginas e seletor de página no painel.
- [ ] Domínio próprio via Cloudflare for SaaS.
- [ ] Métricas por origem e exportação CSV.
- [ ] Horários para agendar, catálogo e pixel de anúncios (Meta e Google), na ordem que fizer sentido. Se o prazo apertar, ficam para depois.

## Fase 7 · E-mails restantes e admin completo (§11, §14)
- [x] Demais e-mails do §14: Dia 3 ("Seus primeiros cliques", só se houver cliques), Dia 7 (dica ligada aos links escolhidos) via `send-lifecycle-emails` e "Você chegou ao limite do Grátis" ao bater 5 links (`src/lib/email/link-limit.ts`), todos deduplicados em `email_logs`.
- [x] Admin completo: KPIs de assinaturas e MRR no Dashboard, nova aba Faturamento (`/admin/faturamento`) e nova aba Atividades (`/admin/atividades`, auditoria `admin_actions` + histórico de `email_logs`), além de Empresas, Moderação e Espera & Feedback.
- [ ] Cabeçalhos de segurança revisados (CSP com nonce, se viável) e checklist de lançamento.
- [ ] **E-mails multilíngues (PT, ES, EN):** implementar Auth Hook (`Send Email`) no Supabase com Edge Function + Resend para enviar e-mails de confirmação, link mágico, troca de e-mail e recuperação de acesso no idioma do usuário (`pt`, `es`, `en`).

## Fase 8 · Cobrança (Stripe, §12) · plano detalhado em `docs/FASE-8-COBRANCA.md`
Decisão de 21/11: por enquanto só **Grátis** e **Pro** (R$ 4,99/mês ou R$ 30,00/ano, que é 50% off do preço regular de R$ 9,98/mês e R$ 60,00/ano, por 12 meses; depois o preço dobra). O Negócios fica para a Fase 6.
- [x] Produto Pro, preços regulares (`pro_monthly`, `pro_yearly`) e cupom `lancamento_50_12m` criados na conta de teste do Stripe em 21/11.
- [x] Portal do Cliente configurado na conta de teste (`bpc_1UeDWKQ6BL3v4hg9LAXgB3PL`, padrão): atualizar cartão, nome e e-mail, histórico de faturas e cancelar ao fim do período com motivo. Troca de plano desligada (só há um plano pago).
- [ ] Repetir a configuração do Portal na conta de produção da Stripe e passar o `return_url` do ambiente (beta ou produção) ao abrir a sessão.
- [ ] Validar o preço regular com a lista de espera e definir o fim do lançamento (`redeem_by`, `max_redemptions`).
- [ ] Preços por região (EUA, Europa, México e América Latina) via `currency_options` e/ou Adaptive Pricing; decidir valores, imposto (Stripe Tax) e idiomas.
- [x] Código de Checkout, Portal e webhook idempotente → `subscriptions` → `profiles.plan` (`src/app/api/stripe/*`, `src/lib/billing*.ts`), com testes da sincronização e do rebaixamento. Só liga onde `STRIPE_SECRET_KEY` existe.
- [x] Tela Plano: "Assinar o Pro" (periodicidade do seletor) para quem está no Grátis; para quem já assina, um resumo (plano e periodicidade, valor atual, fim do desconto de lançamento, próxima cobrança) com "Gerenciar assinatura", mais avisos de pagamento pendente, cancelamento agendado e ativação. As datas e valores do resumo vêm da nossa cópia da assinatura (`created_at` e `current_period_end`) e batem com o teste de renovação anual (R$ 60,00 no mês 12).
- [x] Regras de downgrade: links acima de 5 desativados (não apagados) e marca "Feito com linkmural" de volta. Páginas extras e domínio entram com o Negócios.
- [x] Página pública `/planos`: onde `STRIPE_SECRET_KEY` existe, o Pro aparece como "Disponível" com "Assinar o Pro" (leva ao login e à tela Plano com a periodicidade escolhida); sem a chave, continua "Em breve" com a lista de espera. A página é dinâmica por causa disso.
- [x] Excluir a conta apaga o customer na Stripe (cancela a assinatura); se falhar, a exclusão para.
- [x] Convites ao upgrade nos limites (links, aparência, remover marca) e aviso no painel do que mudou no downgrade.
- [ ] Criar as chaves de teste e o webhook do beta (`beta.linkmural.com/api/stripe/webhook`) na Hostinger (Stripe CLI local já funciona; Supabase do beta já está separado).
- [x] Testado em 21/11 no modo de teste: assinar no anual (R$ 30,00, plano Pro ativado pelo webhook) e **renovação anual no mês 12 (R$ 60,00, sem desconto)**, com relógio de teste.
- [ ] Ainda a testar no modo de teste: assinar no mensal, cancelar pelo Portal (aviso "Cancelamento agendado"), falha de pagamento (`4000 0000 0000 0341`) e exclusão de conta com assinatura.
- [x] Avisar o cliente antes da renovação com aumento de preço (alerta na tela Plano nos 30 dias anteriores + e-mail automático até 15 dias antes via `send-lifecycle-emails` / `email_logs`), já que o valor dobra no mês 12.
- [ ] Fluxo completo em modo de teste, troca para as chaves de produção do Stripe e checklist final.

## Fase 9 · Diferenciação & IA (pós-lançamento)
Ideias para tornar o Linkmural mais relevante que o Linktree mantendo o produto simples e focado em conversão (sem criar novos menus nem "mini-sistemas", aprofundando o que já existe e mantendo a página pública leve com Lighthouse mobile ≥ 90).

**Curto prazo · Conversão do Pro**
- [ ] **Botão "Melhorar texto" com IA (Pro e Studio):** ícone discreto nos campos de bio, títulos/subtítulos de links e cards de serviço para gerar copy orientada a clique, com cota mensal por plano.
- [ ] **WhatsApp pré-preenchido por serviço:** nos cards de Serviço (`service`), abrir o WhatsApp com mensagem pronta incluindo o nome do serviço escolhido.
- [ ] **Kit "Balcão & Stories" em 1 clique:** gerar automaticamente plaquinha pronta para imprimir (A5/A6) e card vertical para Stories a partir do QR Code (`/qr`) usando as cores e fonte do tema da página.

**Médio prazo · Diferenciação do Linktree**
- [ ] **Importação do Linktree / Montar página com 1 frase (Onboarding + IA):** colar a URL do Linktree atual ou descrever o negócio em 1 linha para importar links e montar o Bento Grid pronto (tamanhos, destaque e copy sugerida).
- [ ] **Pix Copia e Cola oficial (BR Code):** evoluir a detecção de chave Pix para gerar QR Code + payload oficial do Banco Central (chave, nome, cidade e valor opcional nos cards de serviço), sem taxas nem gateway.
- [ ] **Consultor de métricas com IA + resumo por e-mail (Pro e Studio):** card em `/app/metricas` e e-mail automático via Resend (mensal no Pro, semanal no Studio) com 2 ou 3 recomendações práticas baseadas nos cliques do período, com cache no banco.

**Plano Studio · Ticket maior**
- [ ] **Selo de Prova Social do Google:** selo discreto no cabeçalho ou card exibindo nota e quantidade de avaliações no Google + botão direto para avaliar.
- [ ] **Links inteligentes por horário e agendamento:** usar o `hours` existente para exibir link/aviso alternativo quando o negócio estiver fechado e agendar data de início/fim para links promocionais.
- [ ] **Assistente de triagem com IA na página pública (Studio):** botão sob demanda (carrega JS só ao clicar, preservando o Lighthouse) treinado com os dados já cadastrados (horários, endereço, serviços e FAQ opcional), respondendo dúvidas básicas e encaminhando o visitante para o WhatsApp com a mensagem pré-preenchida; com cota mensal de mensagens e rate limit.

## Fase 10 · Blog & Aquisição Orgânica (SEO/AEO)
Canal editorial para capturar tráfego de topo e meio de funil no Brasil (arquitetura Hub & Spoke) e direcionar autoridade e cliques para `/para/[nicho]`, `/comparar/[slug]`, `/ferramentas/*` e `/cadastro`, sem adicionar CMS pesado.

**Base técnica**
- [x] **Reserva de slug:** garantir `blog` em `reserved_slugs` no Supabase.
- [x] **Estrutura de conteúdo no repositório:** artigos em Markdown/MDX (`content/blog/*.mdx` ou módulo tipado) com frontmatter (`title`, `description`, `slug`, `category`, `publishedAt`, `updatedAt`, `aeoQuestion`, `aeoAnswer`, `faqs`, `relatedNiches`, `relatedComparisons`).
- [x] **Rotas e layout:** `/blog` (listagem com filtro por pilar/categoria) e `/blog/[slug]` em `src/app/(site)/(marketing)/blog/`, usando `MarketingChrome`, índice de seções e artigos relacionados.
- [x] **SEO, AEO e OG automáticos:** incluir `/blog` e `/blog/[slug]` em `src/app/sitemap.ts` e em `buildLlmsTxt` / `buildLlmsFullTxt` (`src/lib/seo.ts`); schemas `BlogPosting`, `BreadcrumbList` e `FAQPage` via `JsonLd`; capa OG dinâmica em `/blog/[slug]/opengraph-image.tsx`.
- [x] **Navegação e conversão:** adicionar link `Blog` no header e footer (`MarketingChrome.tsx`), card contextual para `/para/[nicho]` ou `/comparar/[slug]` no meio do artigo e `SlugClaimForm` no rodapé do post.

**Como publicar:** um arquivo por artigo em `src/lib/blog/posts/`, listado em `ALL_POSTS` (`src/lib/blog/index.ts`). Ele entra no ar sozinho no dia de `publishedAt` (horário de São Paulo); fora de linkmural.com os agendados aparecem marcados, para revisão.

**Calendário:** 7 posts no lançamento e depois 3 por semana até 12/03/2027, em `docs/editorial/pauta-blog-dez26-mar27.md`.

**Primeiro lote editorial (6 artigos pilares)**
- [x] *Quanto custa o Linktree em reais (e 5 alternativas brasileiras sem IOF)* → linka para `/comparar/linkmural-vs-linktree` e `/planos`.
- [x] *Como colocar link do WhatsApp com mensagem pronta na bio do Instagram* → linka para `/cadastro`.
- [x] *O que colocar no link na bio de médicos, dentistas e clínicas* → linka para `/para/medicos` e nichos de saúde.
- [x] *Bento Grid na bio: por que substituir a lista de links tradicional* → linka para `/comparar/linkmural-vs-linktree`.
- [x] *Como medir de onde vêm os cliques da sua bio usando UTM (guia prático)* → linka para `/ferramentas/gerador-de-utm`.
- [x] *QR Code no balcão: como transformar visitas presenciais em seguidores e contatos no WhatsApp* → linka para `/para` e `/cadastro`.

---

### Como pedir cada fase ao Claude Code
> Leia `CLAUDE.md`, `docs/HANDOFF.md` (seções X, Y) e a Fase N do `docs/ROADMAP.md`. Faça um plano curto, confirme comigo e implemente item por item, rodando lint, typecheck e testes ao final de cada um. Marque os itens concluídos no ROADMAP.
