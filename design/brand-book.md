# Linkmural

Linkmural é a página de links para empresas e profissionais: academias, clínicas, profissionais liberais e lojas. Todos os links do negócio ficam num mural só, num endereço simples: linkmural.com/nome-da-empresa.

A marca é **sóbria, moderna e simpática**. Sóbria na base (tinta, papel, bordas finas); simpática no Muralzinho, no Fofo e nos pastéis.

> Marca v2 (dez/2026). Substitui a marca do verde-limão e do alfinete. Arquivos antigos em `assets/logos/`; os novos em `assets/logos/v2/`.

## Ideia da marca

O símbolo é o **Muralzinho**: um quadro branco em 3D, com espessura e brilho, e três linhas coloridas (azul, lilás e pêssego), do link mais importante ao menos. Ele se lê na hora como "seus links, organizados num lugar só".

O mascote é o **Fofo**: uma pelúcia azul com visor no rosto e orelhas em forma de elo, que segura o Muralzinho entre as mãos. A logo assina; o Fofo conta a história.

## Voz

Falamos com o dono do negócio de igual para igual: direto, animado, sem jargão de tecnologia.

- Faça: frases curtas, verbos de ação ("Crie sua página", "Organize seus links"), números concretos ("4 de 5 links").
- Faça: tratar por "você"; nomes de planos com inicial maiúscula (Grátis, Pro, Negócios).
- Evite: termos técnicos (URL, deploy, SaaS), exclamações em sequência, emoji em textos de interface.
- O nome escrito é sempre **linkmural**, em minúsculas, no logo. Em texto corrido, **Linkmural**.

## Logo

Arquivos em `assets/logos/v2/` (o `README.md` da pasta lista cada um). O logo é o Muralzinho à esquerda e o nome à direita, em Onest SemiBold, minúsculas, espaçamento −3,5%, já convertido em curvas.

- **Principal** (`linkmural-logo-principal.svg`): nome em tinta. Fundos claros, azul e pastéis.
- **Negativa** (`linkmural-logo-negativo.svg`): nome em branco. Fundo tinta ou escuro.
- **Uma cor** (`linkmural-logo-mono.svg`, `-mono-branco.svg`): versão plana, só para carimbo, bordado, gravação e impressão em 1 cor. No digital, sempre o Muralzinho 3D.
- **Símbolo sozinho:** avatar, ícone do app, carimbo. Abaixo de 24px, use `linkmural-favicon.svg`.
- **Construção:** o Muralzinho tem 1,5× a altura do "l" e fica centrado nele; o espaço até o nome é 1/5 da largura do Muralzinho.
- **Área de proteção:** 1/4 da altura do Muralzinho em volta de tudo.
- **Tamanho mínimo:** logo completo com 120px de largura; símbolo com 24px; favicon com 16px.

Não faça:
- Trocar a ordem ou as cores das linhas do Muralzinho.
- Usar a versão plana no digital, ou achatar o Muralzinho.
- Esticar, girar, aplicar outra sombra, contorno ou brilho.
- Reescrever o nome em outra fonte ou com inicial maiúscula no logo.

## Mascote: Fofo

- Pelúcia azul (#38BDF8 com degradê), visor claro com olhos e boca em tinta, orelhas em forma de elo, sem antena.
- Sempre segura o Muralzinho na frente do corpo, com as duas mãos nas bordas.
- Expressões: feliz e surpreso. Nunca bravo ou triste.
- Usos: campanhas, vídeos, redes, telas vazias, onboarding e e-mails. Fundo preferido: `butter` ou `paper`.
- Não substitui o logo: em cabeçalhos, favicon e ícone do app, use o Muralzinho.

## Cores

A base é neutra e o azul é a assinatura. Proporção de referência: **70% paper e surface, 20% ink, 10% accent e pastéis**.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `paper` | #F7F7F8 | #0F0F11 | Fundo principal |
| `surface` | #FFFFFF | #1A1A1D | Cards e painéis |
| `ink` | #17171A | #F4F4F5 | Texto, ícones, nome do logo |
| `ink-muted` | #5F5F66 | #A1A1AA | Texto secundário (5,9:1) |
| `line` | #E6E6E9 | #2A2A2E | Bordas de cards e divisórias |
| `line-strong` | #8E8E96 | #6B6B73 | Bordas de campos e chips (3,2:1) |
| `accent` | #38BDF8 | #38BDF8 | Destaques, selos, ícones sobre preto |
| `accent-strong` | #0EA5E9 | #7DD3FC | Hover de preenchimentos em accent |
| `action` | #0277B6 | #0277B6 | Preenchimento forte com texto branco (4,9:1) |
| `action-strong` | #0369A1 | #0369A1 | Hover de preenchimentos em `action` |
| `accent-soft` | #E0F4FE | #0C2A3A | Avisos, seleção, etiquetas |
| `accent-text` | #0369A1 | #7DD3FC | Links em texto corrido (5,9:1) |
| `lilac` / `lilac-soft` | #B9A4FF / #EFEAFF | — / #251D3D | Pastel de apoio |
| `peach` / `peach-soft` | #FFB08A / #FFEDE4 | — / #3A2219 | Pastel de apoio |
| `lilac-strong` / `peach-strong` | #7A5AE0 / #C9581F | #B9A4FF / #FFB08A | Traço de ícone colorido sem fundo (menu do painel) |
| `butter` | #FFF3D1 | #33290F | Fundo do Fofo e de campanhas |

Regras:
- `accent` é só preenchimento, com `on-accent` (tinta) por cima: 8,4:1. **Nunca use accent como cor de texto sobre fundo claro** (2,1:1). Para link escrito, use `accent-text`.
- Texto branco sobre accent não passa.
- **Botões (dez/2026):** formato de tecla. Fundo claro (`*-soft`), texto escuro da mesma cor, contorno de 1px e borda inferior de 3px em `*-edge`, cantos de 12px; ao apertar, a borda afunda. Azul para a ação principal, verde para adicionar e salvar, vermelho para excluir, neutro para o resto. O botão fixo "Prévia" é preto com ícone `accent`.
- Pastéis (`lilac`, `peach`, `butter` e os `-soft`) são fundo de bloco, etiqueta e ilustração, sempre com texto tinta. Um pastel por peça, além do azul.
- No tema escuro, `paper` e `ink` se invertem; o `accent` continua igual.
- `positive`, `warning` e `negative` são só para estados (ativo, atenção, erro), nunca decoração.
- Anel de foco: `focus`, 2px com 2px de folga.

## Tipografia

**Onest** em tudo: títulos, interface e textos corridos. Google Fonts, gratuita para uso comercial.

| Estilo | Tamanho / linha | Peso | Espaçamento |
|---|---|---|---|
| `display-2xl` | 80 / 84px | 600 | −3,5% |
| `display-xl` | 64 / 68px | 600 | −3% |
| `display-lg` | 40 / 46px | 600 | −3% |
| `display-md` | 26 / 32px | 600 | −2% |
| `title` | 20 / 28px | 600 | −1% |
| `body-lg` | 17 / 26px | 400 | 0 |
| `body` | 15 / 22px | 400 | 0 |
| `small` | 13 / 18px | 400 | 0 |
| `caption` | 12 / 16px | 500 | +1% |

- Pesos: 400 texto, 500 botões e rótulos, 600 títulos, 700 só em números de destaque.
- Uma família só, do logo ao rodapé. Os estilos da página pública continuam com as fontes de cada estilo (`styles.json`).

## Forma

- **Plano com bordas:** cards em `surface` sobre `paper`, borda de 1px em `line`, sem sombra parada. Sombra só em hover, menus e diálogos.
- Cantos arredondados: `radius-lg` (20px) nos cards, `radius-xl` (28px) em blocos grandes e no ícone do app, pílulas (`radius-pill`) em botões e etiquetas.
- O único elemento com volume é a marca: o Muralzinho e o Fofo. A interface em volta é plana, para eles se destacarem.

## Ícones

Kit v2 em `icons-v2.json` (54 ícones) e um SVG por ícone em `assets/icons/v2/`. Linha arredondada: traço de **2px** num quadro de 24px, pontas e cantos arredondados, sem preenchimento, cantos de retângulo com raio de 3 a 4,5px. Os nomes são os mesmos do kit antigo (`lm:<nome>` continua valendo), mais 16 novos: `mural`, `click`, `sparkle`, `home`, `user`, `settings`, `logout`, `trash`, `eye`, `image`, `smartphone`, `clock`, `download`, `heart`, `chevron`, `hamburger`.

- Em interface, use 16 a 24px na cor do texto ao lado (`ink` ou `ink-muted`). Em 16px, o traço pode cair para 1,75px.
- Ícone dentro de um bloco colorido: fundo `accent-soft` ou um pastel `-soft`, ícone em `ink`.
- Ícones de redes sociais na página pública continuam com o logotipo oficial (`si:`); no restante, o mesmo traço da marca.

## Movimento

- O Muralzinho entra com um leve quique (`duration-pin` + `ease-pin`); as três linhas aparecem da esquerda, uma de cada vez.
- O Fofo flutua devagar e pisca a cada 4 segundos.
- Sempre respeitar `prefers-reduced-motion`.

## Aplicações

- **Página de links:** fundo `paper`, cards `surface`, cores do estilo escolhido. No rodapé do plano Grátis, o selo "Feito com linkmural" com o Muralzinho de 16px.
- **Painel:** interface clara e discreta em Onest; o azul aparece só no botão principal e nos destaques.
- **Site:** o Fofo como herói da homepage, sobre `butter` ou `paper`.
- **Redes sociais:** avatar com o Muralzinho sobre tinta ou azul; posts com o Fofo e blocos de pastel.
- **Ícone do app e favicon:** `linkmural-icone-app-tinta.svg` e `linkmural-favicon.svg`.
