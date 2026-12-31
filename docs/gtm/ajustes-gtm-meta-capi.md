# Ajustes no GTM-MVTM8CWK: pixel e API de Conversões (Meta)

**Projeto:** Linkmural · **Contêiner:** `GTM-MVTM8CWK` · **Pixel:** `1500124541987793`
**Base:** auditoria de 02/12/2026 (`auditoria-capi-gtm-linkmural.md`, seção 8) e código do site no commit `9f71e71`.

> Estes passos seguem a auditoria. Quem escreveu não teve acesso ao GTM para conferir as tags e variáveis. Onde o nome na tela for diferente, vale o que está no GTM.
> Faça tudo num **espaço de trabalho novo**, com a versão 8 intacta como ponto de volta.

---

## Antes de começar: nomes reais dos eventos

A auditoria sugere regexes com `inicio_checkout` e `assinatura_concluida`. **Esses nomes não existem no site.** O código envia (ver `src/lib/gtm.ts`):

| Evento do site | O que é |
|---|---|
| `endereco_reservado` | Endereço reservado (landing ou onboarding) |
| `email_signup_confirmado` | Cadastro por e-mail confirmado (`/comecar`) |
| `onboarding_concluido` | Onboarding concluído |
| `begin_checkout` | Envio do formulário de assinar |
| `purchase` | Volta do Stripe em `/app/plano` |

Todo push do site leva `event_id`. `begin_checkout` e `purchase` levam também o objeto `ecommerce` (`value`, `currency`, `items` e, no purchase, `transaction_id`), junto dos campos `value` e `currency` na raiz. O `value` é sempre um número em **reais**, com ponto (ex.: `4.99`).

---

## 1. Criar a variável `DLV - event_id`

1. Variáveis → **Nova** → **Variável da camada de dados** (versão 2).
2. Nome: `DLV - event_id`.
3. Nome da variável da camada de dados: `event_id`.

## 2. Usar o `event_id` do site na integração (achado 8.3a)

Hoje todos os eventos da integração saem com o mesmo `eid` (`abaea16c-…_`, sufixo vazio), porque `…-Get_Event_ID` falha e a integração ignora o `event_id` do site.

1. Abra `FB_CONVERSIONS_API-1500124541987793-Web-Tag-Pixel_Template`. No campo **Event ID**, troque `{{…-Web-Variable-Event_ID_Constant}}` por `{{DLV - event_id}}`.
2. Abra `…-Web-Tag-GA4_Event`. Em **Parâmetros do evento**, adicione `event_id` = `{{DLV - event_id}}`. É esse parâmetro que o servidor de tags vai ler quando existir.
3. **Não apague** `Event_ID_Constant` nem `Get_Event_ID` agora. Só depois de testar (passo 6).

O Purchase usa ID fixo `purchase_<id da assinatura>`; os demais usam `<evento>_<uuid>`.

## 3. Restringir o acionador `…-Web-Trigger-Custom_Event`

Hoje a condição é `Event não contém gtm.`, que deixa passar `gtag.config`, `scroll`, `form_start`, `form_submit`, `click` e todos os eventos do produto.

1. Abra o acionador `…-Web-Trigger-Custom_Event`.
2. Troque a condição para **Event → corresponde à regex (ignorar maiúsc./minúsc.)**:

```
^(endereco_reservado|email_signup_confirmado|onboarding_concluido|begin_checkout|purchase)$
```

3. Se algum outro evento do site também deve ir para a Meta, acrescente o nome na regex.

O acionador `…-Web-Trigger-DOM_Ready` continua responsável pelo `PageView`.

## 4. Um único caminho para cada conversão (achado 8.3b)

Hoje `begin_checkout` e `purchase` disparam duas tags cada (HTML + template), com IDs diferentes: a Meta recebe **dois InitiateCheckout e dois Purchase** por conversão. O caminho mais simples é deixar o template cuidar de tudo e desativar as 5 tags HTML.

1. Abra a variável `…-Web-Variable-FBEventName` e confira o mapeamento. Ele deve ficar assim:

| Evento do site | Evento da Meta |
|---|---|
| `begin_checkout` | `InitiateCheckout` |
| `purchase` | `Purchase` |
| `endereco_reservado` | `Lead` |
| `email_signup_confirmado` | `CompleteRegistration` |
| `onboarding_concluido` | `OnboardingConcluido` |

2. **Antes de desativar**, abra cada tag HTML e veja qual acionador ela usa. A `Meta Pixel - CompleteRegistration (Cadastro E-mail Confirmado)` pode estar ligada a outro evento além de `email_signup_confirmado`; nesse caso, ajuste o mapeamento acima.
3. Em cada uma das 5 tags `Meta Pixel - …` (HTML), use **Pausar** em vez de excluir:
   - `Meta Pixel - Purchase (Assinatura Concluída)`
   - `Meta Pixel - InitiateCheckout (Início de Checkout)`
   - `Meta Pixel - Lead (Endereço Reservado)`
   - `Meta Pixel - CompleteRegistration (Cadastro E-mail Confirmado)`
   - `Meta Pixel - OnboardingConcluido (Custom)`

Isso também acaba com os pares repetidos `Lead` × `endereco_reservado` e `OnboardingConcluido` × `onboarding_concluido`.

## 5. Dados do evento no template (achado 8.3c)

As variáveis `…-Custom_Data_*` leem `eventModel.*`, que só existe em eventos enviados com `gtag()`, não em `dataLayer.push`. Troque as chaves para o objeto `ecommerce`, que o site já envia:

| Campo | Chave da camada de dados |
|---|---|
| value | `ecommerce.value` |
| currency | `ecommerce.currency` |
| transaction_id | `ecommerce.transaction_id` |
| itens / content_ids | `ecommerce.items` |

O Purchase exige `value` e `currency`. O diagnóstico "valor ou moeda inválidos" da Meta deve sumir nas primeiras conversões depois disso.

## 6. Testar no modo Visualizar

1. Clique em **Visualizar** e abra o site. O melhor é usar o **beta** (`beta.linkmural.com`), para não sujar o pixel de produção.
2. No Gerenciador de Eventos da Meta, abra **Eventos de teste** e use o código de teste na navegação.
3. Percorra: reservar endereço → login → Assinar (`begin_checkout`) → voltar do Stripe em `/app/plano` (`purchase`). Use cartão de teste do Stripe.
4. Confira no Tag Assistant:
   - `scroll`, `form_*` e `gtag.config` **não** disparam a tag do pixel.
   - `begin_checkout` e `purchase` disparam **uma** tag cada, com `event_id` preenchido.
   - Nos eventos de teste da Meta, o Purchase tem `eid` = `purchase_<id>` e `value` correto (por exemplo `4.99`).
5. Se tudo bater, apague de vez as 5 tags HTML pausadas e as variáveis `Event_ID_Constant` e `Get_Event_ID`.

## 7. Publicar

**Enviar** → **Publicar e criar versão**, com um nome como "Meta: event_id do site, acionador restrito, tags unificadas". Se algo der errado, volte para a versão 8.

---

## Variáveis de JavaScript personalizado não funcionam neste site

Na verificação de 02/12 (auditoria, seção 9.2), uma variável de JavaScript personalizado que não tinha como falhar voltou `undefined` em todos os eventos, e a `…-Get_Event_ID` da Meta também. A CSP de produção não tem `'unsafe-eval'` em `script-src` (ver `next.config.mjs`), e o GTM precisa dele para executar essas variáveis.

- Use sempre variáveis da camada de dados (DLV) ou de tabela de pesquisa nas tags.
- Não libere `'unsafe-eval'` na CSP.
- O PageView não tem `event_id` vindo do push do GTM (`gtm.dom`). Por isso o `TagManager.tsx` agora faz um push `{ event_id: 'pageview_<uuid>' }` antes do snippet do GTM.

## O que isso não resolve

| Pendência | Onde | Observação |
|---|---|---|
| **Servidor de tags e `transport_url`** | GTM / hospedagem | Continua o bloqueio principal da API de Conversões. Sem isso, os passos acima só corrigem o pixel do navegador. Escolher entre as opções A (sGTM próprio), B (refazer a integração guiada) e C (Gateway da Meta) do relatório. |
| `linkmural.com` na lista de domínios | Gerenciador de Eventos da Meta | Diagnóstico `pixel_new_domains_detected_actions`. |
| CSP: `cdn.jsdelivr.net` e `unpkg.com` bloqueados | `next.config.mjs` | O script `meta-capi-param-builder` só importa quando a API de Conversões estiver ativa. Liberar um CDN público no `script-src` enfraquece a proteção; o melhor caminho é servir o arquivo do próprio domínio. |

## Já verificado no código do site

- O GTM só carrega depois que a pessoa toca em "Aceitar" no aviso de cookies. Para testar no modo Visualizar, aceite primeiro; antes disso nenhuma tag dispara, e os eventos anteriores ao aceite não são enviados.
- Só o `GTM-MVTM8CWK` é carregado (`src/components/site/TagManager.tsx`, só no site e no painel; as páginas dos clientes não carregam o GTM).
- `value` sai em reais nos dois eventos (centavos ÷ 100): `SubscribeButton.tsx` (`begin_checkout`) e `app/plano/page.tsx` (`purchase`).
- O código novo do `dataLayer` está em produção (build do commit `9f71e71`).
