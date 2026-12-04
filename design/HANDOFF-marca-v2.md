# Linkmural · Handoff da marca v2

Pacote completo da nova identidade visual do Linkmural (dezembro de 2026): manual, logo, mascote, ícones, cores, tipografia e o código pronto para aplicar no site.

**Comece pelo manual:** `01-manual/Linkmural MIV v2.pdf` (24 páginas). Este arquivo explica o que tem em cada pasta e como levar a marca para o código.

---

## Resumo da marca

| | |
|---|---|
| **Símbolo** | **Muralzinho**: quadro branco em 3D com três links (azul, lilás e pêssego). |
| **Logo** | Muralzinho + "linkmural" em Onest SemiBold, minúsculas, −3,5%. |
| **Mascote** | **Fofo**: pelúcia azul com visor e orelhas de elo, que segura o Muralzinho. Não substitui o logo. |
| **Cor da marca** | `accent` #38BDF8. Só preenchimento, com texto tinta (#17171A) por cima. Link em texto: `accent-text` #0369A1. |
| **Base** | Papel #F7F7F8, branco #FFFFFF, tinta #17171A, bordas #E6E6E9. |
| **Pastéis** | Lilás #B9A4FF, pêssego #FFB08A, butter #FFF3D1 (+ versões `-soft`). |
| **Tipografia** | **Onest** em tudo (400, 500, 600, 700). |
| **Interface** | Plana com bordas finas, cantos arredondados, sem sombra parada. Só a marca tem volume. |
| **Ícones** | Linha arredondada, traço 2px, grade de 24px. 54 ícones. |

---

## Pastas

```
linkmural-marca-v2/
├─ 01-manual/
│  ├─ Linkmural MIV v2.pdf        Manual completo (A4 paisagem)
│  └─ brand-book.md               Resumo do manual em texto (o mesmo de design/brand-book.md)
├─ 02-logo/                        Mesmo conteúdo de design/assets/logos/v2/
│  ├─ linkmural-logo-principal.svg/.png    Nome em tinta. Fundos claros, azul e pastéis
│  ├─ linkmural-logo-negativo.svg/.png     Nome em branco. Fundos escuros
│  ├─ linkmural-logo-mono*.svg             Uma cor (só carimbo, bordado, gravação)
│  ├─ linkmural-simbolo-*.svg / .png       Muralzinho sozinho (PNG 1024px)
│  ├─ linkmural-icone-app-tinta.svg / -azul.svg
│  ├─ apple-touch-icon.png (180) · icon-192.png · icon-512.png
│  ├─ linkmural-favicon.svg · favicon.ico (16/32/48) · favicon-16/32/48.png
│  └─ README.md
├─ 03-mascote/                     Mesmo conteúdo de design/assets/mascote/
│  ├─ fofo-base.svg/.png           Pose neutra
│  ├─ fofo-<pose>.svg/.png         12 poses (PNG 1024px, fundo transparente)
│  └─ README.md                    Qual pose usar em cada situação
├─ 04-icones/
│  ├─ icons-v2.json                54 ícones (paths para viewBox 0 0 24 24)
│  └─ svg/*.svg                    Um arquivo por ícone (stroke="currentColor")
├─ 05-cores-e-tipografia/
│  ├─ tokens.json                  Fonte da verdade: cores claro/escuro, tipo, espaço, raio, sombra, tempo, curva
│  └─ fontes-onest/                Onest woff2 (latin + latin-ext, 400–700) e licença OFL
└─ 06-codigo/                      Pronto para colar no projeto (Next.js 16 + Tailwind v4)
   ├─ tokens-v2.css                Substitui src/styles/tokens.css
   ├─ globals-theme-v2.css         Trecho do @theme para src/app/globals.css
   ├─ fonts.ts                     Substitui src/lib/fonts.ts (Onest via next/font)
   ├─ icons.ts                     Substitui src/components/ui/icons.ts
   └─ bundle.css                   Classes lm-* da biblioteca de componentes (já na v2)
```

---

## Como aplicar no código

Trabalhar na branch `develop`, conferir em beta.linkmural.com e só então juntar na `main`.

### 1. Cores

1. Trocar `src/styles/tokens.css` por `06-codigo/tokens-v2.css`.
2. Em `src/app/globals.css`, trocar as linhas de cor, fonte e `--text-*` pelas de `06-codigo/globals-theme-v2.css`.
3. Os apelidos `--lime`, `--on-lime`, `--lime-soft` e `--lime-strong` apontam para o azul. As classes `bg-lime`, `text-lime` etc. continuam funcionando, então nada quebra no primeiro deploy.
4. Depois, migrar aos poucos: `bg-lime` → `bg-accent`, `text-on-lime` → `text-on-accent`, `bg-lime-soft` → `bg-accent-soft`, `bg-lime-strong` → `bg-accent-strong`. Hoje são **53 arquivos** com `lime`.
5. **Atenção ao `text-lime`** (38 usos). O verde-limão era legível como texto em fundo escuro, e o azul também é (8,4:1 sobre tinta). Mas em fundo claro o azul **não passa** (2,1:1): ali, troque por `text-accent-text`.
6. Atualizar `themeColor` em `src/app/layout.tsx` de `#F4F4EF` para `#F7F7F8`.

### 2. Fonte

1. Trocar `src/lib/fonts.ts` por `06-codigo/fonts.ts` (exporta `onest`).
2. Em `src/app/(site)/layout.tsx`, trocar `${inter.variable} ${stackSansHeadline.variable}` por `${onest.variable}`.
3. Páginas públicas (`/[slug]`) não mudam: continuam com a fonte do estilo (`src/lib/public-fonts.ts`).

### 3. Ícones

1. Trocar `src/components/ui/icons.ts` por `06-codigo/icons.ts`. Os nomes são os mesmos, então nenhum `<Icon name="…">` precisa mudar.
2. Em `src/components/ui/Icon.tsx`, mudar `strokeWidth = 1.8` para `strokeWidth = 2`.
3. Atualizar `design/lm-icons.json` com os paths de `icons-v2.json`. Os ícones `lm:<nome>` dos clientes continuam válidos.
4. Novos disponíveis: `mural`, `click`, `sparkle`, `home`, `user`, `settings`, `logout`, `trash`, `eye`, `image`, `smartphone`, `clock`, `download`, `heart`, `chevron`, `hamburger`.

### 4. Logo, favicon e ícones do app

| De `02-logo/` | Para |
|---|---|
| `linkmural-favicon.svg` | `src/app/icon.svg` |
| `favicon.ico` | `src/app/favicon.ico` |
| `apple-touch-icon.png` | `src/app/apple-icon.png` |
| `icon-192.png`, `icon-512.png` | `public/` (manifest/PWA) |
| `linkmural-logo-principal.svg`, `-negativo.svg` | Cabeçalho e rodapé do site e do painel |
| `linkmural-simbolo-principal.svg` | Selo "Feito com linkmural" (14–16px) e avatar |

O `opengraph-image.tsx` também precisa ser refeito com o logo novo, o Fofo e a paleta v2.

### 5. Mascote

- SVG para a web (o pelo é um filtro SVG desenhado pelo navegador); PNG para redes, vídeo e e-mail.
- Usos já previstos no produto: estado vazio (`fofo-vazio`), 404 (`fofo-ops`), página publicada (`fofo-publicado`), carregamento (`fofo-carregando`), boas-vindas (`fofo-ola`), upgrade (`fofo-pro`). A tabela completa está em `03-mascote/README.md`.
- Nos SVGs inline, os `id` de gradientes e filtros precisam ser únicos por página. Se usar o mesmo SVG duas vezes na tela, prefixe os ids ou use `<img src>`.

### 6. Regras que não podem quebrar

- Botão principal: fundo `accent`, texto `ink`. **Nunca** texto branco sobre o azul.
- Nunca texto em `accent`, `lilac` ou `peach` sobre fundo claro.
- Área de toque mínima de 44px; foco visível (`focus`, 2px com 2px de folga); `prefers-reduced-motion` respeitado.
- No digital, o logo é sempre o Muralzinho 3D. A versão plana (`mono`) é só para impressão em 1 cor.

---

## Também já atualizado no repositório (branch develop, sem commit)

- `design/tokens.json`, `design/brand-book.md`, `design/bundle.css` e `CLAUDE.md` (regra do azul no lugar do verde-limão).
- `design/assets/logos/v2/`, `design/assets/mascote/`, `design/assets/icons/v2/`, `design/icons-v2.json` e `design/Linkmural MIV v2.pdf`.
- Os READMEs de `design/components/*` ainda citam o verde-limão; atualizar junto com as páginas internas.

## Licenças

- **Onest:** SIL Open Font License 1.1 (`05-cores-e-tipografia/fontes-onest/OFL-LICENSE.txt`). Uso comercial liberado, inclusive embutida no site.
- **Logo, Muralzinho, Fofo e ícones:** criados para o Linkmural, de uso exclusivo da marca.
- **Logos de redes sociais** na página pública: Simple Icons (`si:`). São marcas de terceiros; usar só para apontar para o perfil do próprio cliente.
