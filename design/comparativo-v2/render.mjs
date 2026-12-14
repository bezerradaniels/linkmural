// Renders public/images/comparativo-lista-simples-vs-vitrine-linkmural.png (1200x628).
// Run from the repo root: node design/comparativo-v2/render.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(
  ROOT,
  "public/images/comparativo-lista-simples-vs-vitrine-linkmural.png",
);
const WIDTH = 1200;
const HEIGHT = 628;

const read = (file) => fs.readFileSync(path.join(ROOT, file));
const json = (file) => JSON.parse(read(file));

const tokens = json("design/tokens.json");
const icons = json("design/icons-v2.json").icons;
const cssVars = [
  ...tokens.color.tokens.map((t) => `--${t.name}: ${t.value.light};`),
  ...tokens.radius.tokens.map((t) => `--${t.name}: ${t.value};`),
].join("\n");

const fontFaces = [400, 500, 600, 700]
  .flatMap((weight) =>
    ["latin", "latin-ext"].map((subset) => {
      const file = `design/video-social-v2/fonts/onest-${subset}-${weight}-normal.woff2`;
      const range =
        subset === "latin"
          ? "U+0000-00FF, U+2000-206F, U+2190-21FF"
          : "U+0100-024F";
      return `@font-face { font-family: Onest; font-weight: ${weight}; unicode-range: ${range};
        src: url(data:font/woff2;base64,${read(file).toString("base64")}) format("woff2"); }`;
    }),
  )
  .join("\n");

const logo = `data:image/svg+xml;base64,${read(
  "design/assets/logos/v2/linkmural-logo-principal.svg",
).toString("base64")}`;

const lineIcon = (name, size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;

// Official brand marks (Simple Icons), never redrawn.
const brandIcon = (slug, size) =>
  read(`node_modules/simple-icons/icons/${slug}.svg`)
    .toString()
    .replace(
      "<svg ",
      `<svg width="${size}" height="${size}" fill="currentColor" `,
    );

const bullets = (items) =>
  `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<style>
${fontFaces}
:root { ${cssVars} }
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden;
  background: var(--paper); color: var(--ink);
  font-family: Onest, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.panel {
  position: absolute; top: 24px; width: 560px; height: 580px;
  border-radius: var(--radius-xl);
  display: flex; flex-direction: column; align-items: center; padding-top: 20px;
}
.plain { left: 24px; border: 1px solid var(--line); }
.wall { right: 24px; background: var(--surface); border: 2px solid var(--accent); }
h2 {
  height: 46px; display: flex; align-items: center; gap: 12px;
  font-size: 34px; font-weight: 600; letter-spacing: -0.03em;
}
.plain h2 { color: var(--ink-muted); }
h2 img { height: 42px; margin-top: 2px; }

.phone {
  margin-top: 14px; width: 262px; height: 362px; padding: 12px;
  border-radius: 40px; background: var(--surface);
  display: flex; flex-direction: column; gap: 8px; position: relative;
}
.plain .phone { border: 2px solid var(--line-strong); }
.wall .phone { border: 6px solid var(--ink); background: var(--paper); }
.notch {
  width: 80px; height: 16px; border-radius: var(--radius-pill);
  margin: 0 auto; flex: none;
}
.plain .notch { background: var(--line); }
.wall .notch { background: var(--ink); }

.stack { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px; padding: 0 8px; }
.stack div {
  height: 50px; border-radius: var(--radius-pill); background: var(--line);
  display: flex; align-items: center; justify-content: center;
  font-size: 20px; font-weight: 500; color: var(--ink-muted);
}

.profile { display: flex; align-items: center; gap: 10px; height: 40px; flex: none; padding: 0 4px; }
.avatar {
  width: 36px; height: 36px; border-radius: 50%; background: var(--lilac);
  display: flex; align-items: center; justify-content: center;
}
.profile b { font-size: 18px; font-weight: 600; letter-spacing: -0.01em; }
.block {
  border-radius: var(--radius-lg); display: flex; align-items: center;
  justify-content: center; font-weight: 600; line-height: 1.15; text-align: center;
}
.hero {
  height: 104px; flex: none; background: var(--accent); color: var(--on-accent);
  flex-direction: column; gap: 6px; font-size: 22px; letter-spacing: -0.01em;
}
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; height: 88px; flex: none; }
.tile {
  background: var(--surface); border: 1px solid var(--line);
  flex-direction: column; gap: 6px; font-size: 17px;
}
.services {
  flex: 1; background: var(--lilac-soft); gap: 8px; font-size: 17px;
}

ul {
  list-style: none; margin-top: 16px; width: 462px;
  font-size: 24px; line-height: 34px; font-weight: 500;
}
li { position: relative; padding-left: 26px; white-space: nowrap; }
li::before {
  content: ""; position: absolute; left: 4px; top: 13px;
  width: 9px; height: 9px; border-radius: 50%; background: var(--accent);
}
.plain ul { color: var(--ink-muted); }
.plain li::before { background: var(--line-strong); }

.arrow {
  position: absolute; left: ${WIDTH / 2 - 28}px; top: ${24 + 80 + 181 - 28}px;
  width: 56px; height: 56px; border-radius: 50%;
  background: var(--ink); color: var(--surface); border: 4px solid var(--paper);
  display: flex; align-items: center; justify-content: center;
}
/* The brand arrow points up-right; turn it to point at the Linkmural side. */
.arrow svg { transform: rotate(45deg); }
</style>
</head>
<body>
  <section class="panel plain">
    <h2>Lista simples na bio</h2>
    <div class="phone">
      <div class="notch"></div>
      <div class="stack">
        <div>Link 1</div><div>Link 2</div><div>Link 3</div><div>Link 4</div>
      </div>
    </div>
    ${bullets([
      "Só botões empilhados",
      "Sem destaque visual",
      "Sem leitura clara de conversão",
    ])}
  </section>

  <section class="panel wall">
    <h2>Vitrine <img src="${logo}" alt="Linkmural"></h2>
    <div class="phone">
      <div class="notch"></div>
      <div class="profile">
        <span class="avatar">${lineIcon("user", 20)}</span>
        <b>Seu negócio</b>
      </div>
      <div class="block hero">
        ${brandIcon("whatsapp", 30)}
        <span>WhatsApp / Agendar</span>
      </div>
      <div class="pair">
        <div class="block tile">${lineIcon("bag", 24)}<span>Loja / Site</span></div>
        <div class="block tile">${brandIcon("pix", 24)}<span>Chave Pix</span></div>
      </div>
      <div class="block services">${lineIcon("chart", 22)}<span>Serviços + Cliques</span></div>
    </div>
    ${bullets([
      "Links, loja e WhatsApp num só lugar",
      "Contatos, vendas e Pix à mão",
      "Cliques por link · comece com R$ 0",
    ])}
  </section>

  <div class="arrow">${lineIcon("arrow", 26)}</div>
</body>
</html>`;

// Falls back to the installed Google Chrome when Playwright's browser is missing.
const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "chrome" }));
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 2,
});
await page.setContent(html);
await page.evaluate(async () => {
  await document.fonts.ready;
});
const shot = await page.screenshot();
await browser.close();

await sharp(shot)
  .resize(WIDTH, HEIGHT)
  .png({ compressionLevel: 9 })
  .toFile(OUT);
console.log(`Wrote ${path.relative(ROOT, OUT)}`);
