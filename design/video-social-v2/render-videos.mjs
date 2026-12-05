import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const QRCode = require("qrcode");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..");
const FONTS_DIR = path.join(__dirname, "fonts");
const OUT_DIR = path.join(__dirname, "out");
const PREVIEWS_DIR = path.join(OUT_DIR, "previews");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PREVIEWS_DIR, { recursive: true });

const FPS = 30;
const DURATION_SEC = 12;
const TOTAL_FRAMES = FPS * DURATION_SEC; // 360 frames

const FORMATS = [
  {
    id: "reels-9x16",
    filename: "linkmural-reels-9x16.mp4",
    width: 1080,
    height: 1920,
    isReels: true,
  },
  {
    id: "feed-4x5",
    filename: "linkmural-feed-4x5.mp4",
    width: 1080,
    height: 1350,
    isReels: false,
  },
];

const iconsData = JSON.parse(
  fs.readFileSync(path.join(ROOT, "design", "icons-v2.json"), "utf8"),
);

function iconSvg(name, size = 28, strokeWidth = 2.1) {
  const d = iconsData.icons[name];
  if (!d) throw new Error(`Unknown icon: ${name}`);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

function toDataUri(filePath, mime) {
  return `data:${mime};base64,${fs.readFileSync(filePath).toString("base64")}`;
}

const logoPrincipal = toDataUri(
  path.join(ROOT, "design", "assets", "logos", "v2", "linkmural-logo-principal.svg"),
  "image/svg+xml",
);

const fofoPath = fs.existsSync(
  path.join(ROOT, "design", "assets", "mascote", "fofo-publicado.png"),
)
  ? path.join(ROOT, "design", "assets", "mascote", "fofo-publicado.png")
  : path.join(ROOT, "design", "assets", "mascote", "fofo-base.png");
const fofoImg = toDataUri(fofoPath, "image/png");

const qrSvgRaw = await QRCode.toString("https://linkmural.com/criar", {
  type: "svg",
  margin: 0,
  color: { dark: "#17171A", light: "#FFFFFF" },
  errorCorrectionLevel: "M",
});
const qrDataUri = `data:image/svg+xml;base64,${Buffer.from(qrSvgRaw).toString("base64")}`;

function buildFontCss() {
  const weights = [400, 500, 600, 700];
  return weights
    .map((w) => {
      const latin = toDataUri(
        path.join(FONTS_DIR, `onest-latin-${w}-normal.woff2`),
        "font/woff2",
      );
      const ext = toDataUri(
        path.join(FONTS_DIR, `onest-latin-ext-${w}-normal.woff2`),
        "font/woff2",
      );
      return `
        @font-face {
          font-family: 'Onest';
          font-style: normal;
          font-weight: ${w};
          font-display: block;
          src: url('${ext}') format('woff2');
          unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
        }
        @font-face {
          font-family: 'Onest';
          font-style: normal;
          font-weight: ${w};
          font-display: block;
          src: url('${latin}') format('woff2');
          unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
        }
      `;
    })
    .join("\n");
}

const FONT_CSS = buildFontCss();

function buildHtml(fmt) {
  const { width, height, isReels } = fmt;
  const padTop = isReels ? 210 : 84;
  const padBottom = isReels ? 300 : 80;
  const headlineSize = isReels ? 80 : 68;
  const subSize = isReels ? 34 : 30;
  const stagePad = isReels ? "52px 44px" : "42px 40px";
  const cardHeight = isReels ? 640 : 535;
  const linkH = isReels ? 92 : 78;
  const linkGap = isReels ? 18 : 14;
  const linkStride = linkH + linkGap;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<style>
  ${FONT_CSS}
  :root {
    --paper: #F7F7F8;
    --surface: #FFFFFF;
    --ink: #17171A;
    --ink-muted: #5F5F66;
    --line: #E6E6E9;
    --accent: #38BDF8;
    --on-accent: #17171A;
    --accent-soft: #E0F4FE;
    --action: #0277B6;
    --on-action: #FFFFFF;
    --lilac: #B9A4FF;
    --lilac-soft: #EFEAFF;
    --peach: #FFB08A;
    --peach-soft: #FFEDE4;
    --butter: #FFF3D1;
    --positive: #1E7A43;
    --positive-soft: #E3F4E9;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: var(--paper);
    color: var(--ink);
    font-family: 'Onest', system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    font-variant-numeric: tabular-nums;
  }
  .canvas {
    position: relative;
    width: ${width}px;
    height: ${height}px;
    padding: ${padTop}px 68px ${padBottom}px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    background: var(--paper);
  }
  .brand-row {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 60px;
  }
  .brand-row img {
    height: ${isReels ? 58 : 50}px;
    width: auto;
  }

  /* Headline area */
  .headline-wrap {
    position: relative;
    width: 100%;
    height: ${isReels ? 260 : 210}px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
  }
  .headline-slide {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: ${isReels ? 22 : 16}px;
    opacity: 0;
  }
  .headline-slide h1 {
    font-size: ${headlineSize}px;
    line-height: 1.03;
    font-weight: 700;
    letter-spacing: -0.035em;
    color: var(--ink);
    max-width: 900px;
  }
  .headline-slide p {
    font-size: ${subSize}px;
    line-height: 1.32;
    font-weight: 400;
    color: var(--ink-muted);
    max-width: 820px;
  }

  /* Chromatic stage */
  .stage-shell {
    position: relative;
    width: 100%;
    border-radius: 48px;
    padding: ${stagePad};
    background: var(--accent-soft);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .card {
    position: relative;
    width: 100%;
    height: ${cardHeight}px;
    border-radius: 36px;
    border: 2px solid var(--line);
    background: var(--surface);
    box-shadow: 0 24px 60px rgba(23, 23, 26, 0.10);
    padding: ${isReels ? "42px 40px" : "34px 36px"};
    overflow: hidden;
  }
  .scene {
    position: absolute;
    inset: ${isReels ? "42px 40px" : "34px 36px"};
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    opacity: 0;
    pointer-events: none;
  }

  /* Scene 1: Published Page */
  .page-head {
    display: flex;
    align-items: center;
    gap: 22px;
    padding-bottom: ${isReels ? 28 : 22}px;
    border-bottom: 2px solid var(--line);
  }
  .avatar {
    width: ${isReels ? 82 : 70}px;
    height: ${isReels ? 82 : 70}px;
    border-radius: 999px;
    background: var(--accent-soft);
    display: grid;
    place-items: center;
    font-size: ${isReels ? 30 : 26}px;
    font-weight: 700;
    color: var(--ink);
    flex-shrink: 0;
  }
  .biz-name {
    font-size: ${isReels ? 34 : 30}px;
    font-weight: 700;
    color: var(--ink);
    line-height: 1.15;
  }
  .biz-url {
    font-size: ${isReels ? 26 : 23}px;
    color: var(--ink-muted);
    margin-top: 4px;
  }
  .status-open {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: ${isReels ? 25 : 22}px;
    font-weight: 600;
    color: var(--positive);
  }
  .status-dot {
    width: 14px;
    height: 14px;
    border-radius: 999px;
    background: var(--positive);
  }
  .links-area {
    position: relative;
    height: ${linkStride * 3 - linkGap}px;
    width: 100%;
  }
  .link-pill {
    position: absolute;
    left: 0;
    height: ${linkH}px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 0 32px;
    font-size: ${isReels ? 31 : 27}px;
    font-weight: 600;
    will-change: transform, opacity;
  }
  .link-pill.primary {
    top: 0;
    width: 100%;
    background: var(--accent);
    color: var(--on-accent);
    z-index: 3;
  }
  .link-pill.mid {
    top: ${linkStride}px;
    width: 88%;
    background: var(--lilac);
    color: var(--ink);
    z-index: 2;
  }
  .link-pill.bot {
    top: ${linkStride * 2}px;
    width: 75%;
    background: var(--peach);
    color: var(--ink);
    z-index: 1;
  }
  .pill-arrow {
    margin-left: auto;
    position: relative;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
  }
  .tap-ring {
    position: absolute;
    inset: -6px;
    border-radius: 999px;
    background: rgba(23, 23, 26, 0.24);
    opacity: 0;
    transform: scale(0.5);
  }
  .scene-foot {
    font-size: ${isReels ? 25 : 22}px;
    color: var(--ink-muted);
  }

  /* Scene 2: Clicks Analytics */
  .metrics-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
  }
  .metrics-label {
    font-size: ${isReels ? 26 : 23}px;
    color: var(--ink-muted);
  }
  .metrics-total {
    font-size: ${isReels ? 66 : 56}px;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.05;
    margin-top: 4px;
  }
  .metrics-delta {
    font-size: ${isReels ? 28 : 24}px;
    font-weight: 700;
    color: var(--positive);
    background: var(--positive-soft);
    padding: 10px 20px;
    border-radius: 999px;
  }
  .bars-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 18px;
    height: ${isReels ? 210 : 170}px;
    align-items: end;
  }
  .bar-col {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
  }
  .bar-track {
    width: 100%;
    flex: 1;
    display: flex;
    align-items: flex-end;
  }
  .bar-fill {
    width: 100%;
    border-radius: 14px 14px 6px 6px;
    background: var(--accent);
    transform-origin: bottom;
    transform: scaleY(0);
  }
  .bar-fill.peak {
    background: var(--action);
  }
  .bar-day {
    font-size: ${isReels ? 23 : 21}px;
    color: var(--ink-muted);
    font-weight: 500;
  }
  .top-links {
    border-top: 2px solid var(--line);
    padding-top: ${isReels ? 16 : 12}px;
    display: flex;
    flex-direction: column;
    gap: ${isReels ? 18 : 14}px;
  }
  .top-row {
    display: flex;
    align-items: center;
    gap: 20px;
    font-size: ${isReels ? 26 : 23}px;
  }
  .top-name {
    width: 245px;
    font-weight: 600;
    color: var(--ink);
    flex-shrink: 0;
  }
  .meter-bg {
    flex: 1;
    height: 16px;
    border-radius: 999px;
    background: var(--paper);
    overflow: hidden;
  }
  .meter-fill {
    height: 100%;
    border-radius: 999px;
    transform-origin: left;
    transform: scaleX(0);
  }
  .top-num {
    width: 68px;
    text-align: right;
    font-weight: 700;
    color: var(--ink);
  }

  /* Scene 3: Share */
  .url-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 18px 16px 32px;
    border-radius: 999px;
    border: 2px solid var(--line);
    background: var(--paper);
  }
  .url-text {
    font-size: ${isReels ? 30 : 26}px;
    font-weight: 600;
    color: var(--ink);
  }
  .copy-pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 12px 24px;
    border-radius: 999px;
    font-size: ${isReels ? 25 : 22}px;
    font-weight: 700;
    background: var(--surface);
    color: var(--ink);
  }
  .copy-pill.copied {
    background: var(--positive-soft);
    color: var(--positive);
  }
  .share-body {
    display: flex;
    align-items: center;
    gap: 44px;
  }
  .qr-box {
    position: relative;
    width: ${isReels ? 270 : 228}px;
    height: ${isReels ? 270 : 228}px;
    border-radius: 32px;
    border: 2px solid var(--line);
    background: var(--surface);
    display: grid;
    place-items: center;
    overflow: hidden;
    flex-shrink: 0;
  }
  .qr-box img {
    width: ${isReels ? 186 : 158}px;
    height: ${isReels ? 186 : 158}px;
  }
  .vf {
    position: absolute;
    width: 24px;
    height: 24px;
    border-color: var(--action);
    border-style: solid;
    opacity: 0.7;
  }
  .vf.tl { top: 20px; left: 20px; border-width: 4px 0 0 4px; border-radius: 8px 0 0 0; }
  .vf.tr { top: 20px; right: 20px; border-width: 4px 4px 0 0; border-radius: 0 8px 0 0; }
  .vf.bl { bottom: 20px; left: 20px; border-width: 0 0 4px 4px; border-radius: 0 0 0 8px; }
  .vf.br { bottom: 20px; right: 20px; border-width: 0 4px 4px 0; border-radius: 0 0 8px 0; }
  .qr-laser {
    position: absolute;
    left: 22px;
    right: 22px;
    top: 22px;
    height: 44px;
    opacity: 0;
  }
  .qr-laser-line {
    height: 4px;
    border-radius: 999px;
    background: var(--action);
  }
  .qr-laser-glow {
    height: 40px;
    background: linear-gradient(to bottom, rgba(56, 189, 248, 0.35), transparent);
  }
  .channels {
    display: flex;
    flex-direction: column;
    gap: ${isReels ? 28 : 20}px;
    flex: 1;
  }
  .channel-item {
    display: flex;
    align-items: center;
    gap: 20px;
    font-size: ${isReels ? 30 : 26}px;
    font-weight: 600;
    color: var(--ink);
    opacity: 0;
  }
  .channel-icon {
    width: ${isReels ? 64 : 56}px;
    height: ${isReels ? 64 : 56}px;
    border-radius: 999px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  /* Scene 4: Final CTA Overlay inside stage */
  .cta-scene {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: ${isReels ? 30 : 22}px;
    text-align: center;
    padding: 40px;
    opacity: 0;
  }
  .cta-fofo {
    height: ${isReels ? 250 : 200}px;
    width: auto;
  }
  .cta-title {
    font-size: ${isReels ? 50 : 42}px;
    line-height: 1.08;
    font-weight: 700;
    letter-spacing: -0.03em;
    color: var(--ink);
    max-width: 680px;
  }
  .cta-btn {
    display: inline-flex;
    align-items: center;
    gap: 16px;
    height: ${isReels ? 92 : 80}px;
    padding: 0 46px;
    border-radius: 999px;
    background: var(--action);
    color: var(--on-action);
    font-size: ${isReels ? 32 : 28}px;
    font-weight: 700;
  }

  /* Bottom segmented indicator */
  .tabs {
    width: 100%;
    max-width: 780px;
    display: grid;
    grid-template-columns: 1fr 0.8fr 1.1fr;
    padding: 10px;
    border-radius: 999px;
    border: 2px solid var(--line);
    background: var(--surface);
  }
  .tab {
    position: relative;
    height: ${isReels ? 68 : 58}px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: ${isReels ? 27 : 24}px;
    font-weight: 500;
    color: var(--ink-muted);
    overflow: hidden;
  }
  .tab.active {
    background: var(--paper);
    color: var(--ink);
    font-weight: 700;
  }
  .tab-bar {
    position: absolute;
    left: 24px;
    right: 24px;
    bottom: 6px;
    height: 5px;
    border-radius: 999px;
    background: var(--action);
    transform-origin: left;
    transform: scaleX(0);
    opacity: 0;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="brand-row">
      <img src="${logoPrincipal}" alt="linkmural" />
    </div>

    <div class="headline-wrap">
      <div id="h0" class="headline-slide">
        <h1>Todos os seus links.<br/>Num mural só.</h1>
        <p>WhatsApp, agenda e Pix organizados no topo.</p>
      </div>
      <div id="h1" class="headline-slide">
        <h1>Saiba o que traz<br/>cliente até você.</h1>
        <p>Acompanhe os cliques de cada botão na semana.</p>
      </div>
      <div id="h2" class="headline-slide">
        <h1>Compartilhe em<br/>qualquer lugar.</h1>
        <p>Na bio das redes, no WhatsApp ou com QR Code.</p>
      </div>
      <div id="h3" class="headline-slide">
        <h1>Sua página no ar<br/>em 3 minutos.</h1>
        <p>Grátis para começar, sem cartão de crédito.</p>
      </div>
    </div>

    <div id="stage" class="stage-shell">
      <div class="card">
        <!-- Scene 1: Published Page -->
        <div id="s0" class="scene">
          <div class="page-head">
            <div class="avatar">CA</div>
            <div>
              <div class="biz-name">Clínica Aurora</div>
              <div class="biz-url">linkmural.com/aurora</div>
            </div>
            <div class="status-open">
              <span class="status-dot"></span>Aberto
            </div>
          </div>

          <div class="links-area">
            <div id="p-primary" class="link-pill primary">
              ${iconSvg("calendar", isReels ? 34 : 30)}
              <span>Agendar consulta</span>
              <span class="pill-arrow">
                <span id="tap-ring" class="tap-ring"></span>
                ${iconSvg("arrow", isReels ? 30 : 26)}
              </span>
            </div>
            <div id="p-mid" class="link-pill mid">
              ${iconSvg("chat", isReels ? 34 : 30)}
              <span>Falar no WhatsApp</span>
            </div>
            <div id="p-bot" class="link-pill bot">
              ${iconSvg("payment", isReels ? 34 : 30)}
              <span>Pix e endereço</span>
            </div>
          </div>

          <div class="scene-foot">O link principal vai para o topo com um toque.</div>
        </div>

        <!-- Scene 2: Clicks -->
        <div id="s1" class="scene">
          <div class="metrics-head">
            <div>
              <div class="metrics-label">Cliques nos últimos 7 dias</div>
              <div id="clicks-count" class="metrics-total">0</div>
            </div>
            <div id="clicks-delta" class="metrics-delta">+18%</div>
          </div>

          <div class="bars-grid">
            ${[
              { d: "Seg", h: 45 },
              { d: "Ter", h: 54 },
              { d: "Qua", h: 42 },
              { d: "Qui", h: 64 },
              { d: "Sex", h: 82 },
              { d: "Sáb", h: 100, peak: true },
              { d: "Dom", h: 61 },
            ]
              .map(
                (b, i) => `
              <div class="bar-col">
                <div class="bar-track">
                  <div id="bar-${i}" class="bar-fill ${b.peak ? "peak" : ""}" style="height:${b.h}%"></div>
                </div>
                <div class="bar-day">${b.d}</div>
              </div>`,
              )
              .join("")}
          </div>

          <div class="top-links">
            ${[
              { name: "Agendar consulta", num: 412, pct: 100, col: "var(--action)" },
              { name: "WhatsApp", num: 268, pct: 65, col: "var(--lilac)" },
              { name: "Como chegar", num: 131, pct: 32, col: "var(--peach)" },
            ]
              .map(
                (r, i) => `
              <div class="top-row">
                <span class="top-name">${r.name}</span>
                <span class="meter-bg">
                  <span id="meter-${i}" class="meter-fill" style="width:${r.pct}%;background:${r.col};display:block"></span>
                </span>
                <span class="top-num">${r.num}</span>
              </div>`,
              )
              .join("")}
          </div>
        </div>

        <!-- Scene 3: Share -->
        <div id="s2" class="scene">
          <div class="url-bar">
            <span class="url-text">linkmural.com/aurora</span>
            <span id="copy-pill" class="copy-pill">
              <span id="copy-icon">${iconSvg("copy", isReels ? 26 : 23)}</span>
              <span id="copy-label">Copiar</span>
            </span>
          </div>

          <div class="share-body">
            <div class="qr-box">
              <span class="vf tl"></span>
              <span class="vf tr"></span>
              <span class="vf bl"></span>
              <span class="vf br"></span>
              <img src="${qrDataUri}" alt="QR Code" />
              <div id="qr-laser" class="qr-laser">
                <div class="qr-laser-line"></div>
                <div class="qr-laser-glow"></div>
              </div>
            </div>

            <div class="channels">
              <div id="ch-0" class="channel-item">
                <span class="channel-icon" style="background:var(--accent-soft)">${iconSvg("smartphone", isReels ? 30 : 26)}</span>
                <span>Bio do Instagram</span>
              </div>
              <div id="ch-1" class="channel-item">
                <span class="channel-icon" style="background:var(--peach-soft)">${iconSvg("link", isReels ? 30 : 26)}</span>
                <span>Link no TikTok</span>
              </div>
              <div id="ch-2" class="channel-item">
                <span class="channel-icon" style="background:var(--butter)">${iconSvg("qr", isReels ? 30 : 26)}</span>
                <span>QR Code no balcão</span>
              </div>
            </div>
          </div>

          <div class="scene-foot">Um endereço para redes, WhatsApp e balcão.</div>
        </div>

        <!-- Scene 4: Final CTA -->
        <div id="s3" class="cta-scene">
          <img id="cta-fofo" class="cta-fofo" src="${fofoImg}" alt="Fofo" />
          <div class="cta-title">Crie sua página grátis agora</div>
          <div class="cta-btn">
            <span>linkmural.com/criar</span>
            ${iconSvg("arrow", isReels ? 32 : 28)}
          </div>
        </div>
      </div>
    </div>

    <div id="tabs" class="tabs">
      <div id="tab-0" class="tab active">Sua página<span id="tbar-0" class="tab-bar"></span></div>
      <div id="tab-1" class="tab">Cliques<span id="tbar-1" class="tab-bar"></span></div>
      <div id="tab-2" class="tab">Compartilhar<span id="tbar-2" class="tab-bar"></span></div>
    </div>
  </div>

<script>
  const LINK_STRIDE = ${linkStride};
  const QR_TRAVEL = ${isReels ? 185 : 148};
  const COPY_ICON = ${JSON.stringify(iconSvg("copy", isReels ? 26 : 23))};
  const CHECK_ICON = ${JSON.stringify(iconSvg("check", isReels ? 26 : 23, 2.5))};

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const prog = (t, start, dur) => clamp01((t - start) / dur);
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeInOut = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const easeBack = (x) => {
    const c1 = 1.45, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpColor = (hexA, hexB, t) => {
    const a = parseInt(hexA.slice(1), 16);
    const b = parseInt(hexB.slice(1), 16);
    const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, t));
    const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t));
    const bl = Math.round(lerp(a & 255, b & 255, t));
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  };

  // Timeline (12.0s total):
  // Act 0 (Sua página):    0.0s -> 3.5s
  // Act 1 (Cliques):       3.5s -> 7.0s
  // Act 2 (Compartilhar):  7.0s -> 10.0s
  // Act 3 (CTA Final):    10.0s -> 12.0s
  const ACTS = [
    { start: 0.0, end: 3.5, bg: '#E0F4FE' },
    { start: 3.5, end: 7.0, bg: '#FFF3D1' },
    { start: 7.0, end: 10.0, bg: '#EFEAFF' },
    { start: 10.0, end: 12.0, bg: '#E0F4FE' },
  ];

  const stage = document.getElementById('stage');
  const tabsEl = document.getElementById('tabs');

  window.renderFrame = function(t) {
    // Stage background cross-fade
    let bg = ACTS[0].bg;
    if (t >= 3.2 && t < 3.7) bg = lerpColor(ACTS[0].bg, ACTS[1].bg, easeInOut(prog(t, 3.2, 0.5)));
    else if (t >= 3.7 && t < 6.7) bg = ACTS[1].bg;
    else if (t >= 6.7 && t < 7.2) bg = lerpColor(ACTS[1].bg, ACTS[2].bg, easeInOut(prog(t, 6.7, 0.5)));
    else if (t >= 7.2 && t < 9.7) bg = ACTS[2].bg;
    else if (t >= 9.7 && t < 10.2) bg = lerpColor(ACTS[2].bg, ACTS[3].bg, easeInOut(prog(t, 9.7, 0.5)));
    else if (t >= 10.2) bg = ACTS[3].bg;
    stage.style.background = bg;

    // Headlines & scenes cross-fade
    ACTS.forEach((act, i) => {
      const h = document.getElementById('h' + i);
      const s = document.getElementById('s' + i);
      const enter = i === 0 ? easeOut(prog(t, 0.0, 0.45)) : easeOut(prog(t, act.start, 0.35));
      const exit = i === 3 ? 0 : easeInOut(prog(t, act.end - 0.28, 0.28));
      const alpha = clamp01(enter * (1 - exit));
      const yIn = (1 - enter) * 26;
      const yOut = -exit * 18;
      h.style.opacity = alpha;
      h.style.transform = 'translateY(' + (yIn + yOut).toFixed(2) + 'px)';
      s.style.opacity = alpha;
      s.style.transform = 'translateY(' + ((1 - enter) * 22 - exit * 14).toFixed(2) + 'px) scale(' + (0.985 + 0.015 * alpha).toFixed(4) + ')';
    });

    // Bottom tabs (visible during Acts 0..2, softly fades out on Act 3)
    const tabsAlpha = 1 - easeOut(prog(t, 9.8, 0.35));
    tabsEl.style.opacity = tabsAlpha;
    tabsEl.style.transform = 'translateY(' + ((1 - tabsAlpha) * 16).toFixed(2) + 'px)';
    for (let i = 0; i < 3; i++) {
      const tab = document.getElementById('tab-' + i);
      const bar = document.getElementById('tbar-' + i);
      const active = t >= ACTS[i].start && t < ACTS[i].end;
      tab.className = active ? 'tab active' : 'tab';
      if (active) {
        const p = prog(t, ACTS[i].start, ACTS[i].end - ACTS[i].start);
        bar.style.opacity = 1;
        bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      } else {
        bar.style.opacity = 0;
        bar.style.transform = 'scaleX(0)';
      }
    }

    // --- Act 0 choreography: link promotion + tap ripple ---
    if (t < 3.8) {
      const pPrimary = document.getElementById('p-primary');
      const pMid = document.getElementById('p-mid');
      const pBot = document.getElementById('p-bot');
      const tapRing = document.getElementById('tap-ring');

      // Primary starts at slot 2 (2 * LINK_STRIDE), glides up to slot 0 between 1.0s and 1.75s
      const pAppear = easeOut(prog(t, 0.15, 0.35));
      const promote = easeInOut(prog(t, 1.05, 0.72));
      const lift = Math.sin(promote * Math.PI) * 0.035;
      const yPrimary = lerp(LINK_STRIDE * 2, 0, promote);
      pPrimary.style.opacity = pAppear;
      pPrimary.style.transform = 'translateY(' + yPrimary.toFixed(2) + 'px) scale(' + (1 + lift).toFixed(4) + ')';

      // Mid & Bot start shifted up by -LINK_STRIDE (slots 0 & 1), glide down to slots 1 & 2
      const shift1 = easeInOut(prog(t, 1.12, 0.65));
      const shift2 = easeInOut(prog(t, 1.18, 0.65));
      pMid.style.transform = 'translateY(' + lerp(-LINK_STRIDE, 0, shift1).toFixed(2) + 'px)';
      pBot.style.transform = 'translateY(' + lerp(-LINK_STRIDE, 0, shift2).toFixed(2) + 'px)';

      // Tap ripple at 2.1s -> 2.85s
      const tap = prog(t, 2.05, 0.75);
      if (tap > 0 && tap < 1) {
        tapRing.style.opacity = (Math.sin(tap * Math.PI) * 0.6).toFixed(3);
        tapRing.style.transform = 'scale(' + lerp(0.5, 2.1, easeOut(tap)).toFixed(3) + ')';
      } else {
        tapRing.style.opacity = 0;
      }
    }

    // --- Act 1 choreography: clicks counter + staggered bars + meters ---
    if (t >= 3.3 && t < 7.3) {
      const local = t - 3.5;
      const countP = easeOut(prog(local, 0.1, 1.2));
      const val = Math.round(1284 * countP);
      document.getElementById('clicks-count').textContent = val.toLocaleString('pt-BR');

      const deltaP = easeBack(prog(local, 0.45, 0.45));
      const deltaEl = document.getElementById('clicks-delta');
      deltaEl.style.opacity = clamp01(prog(local, 0.45, 0.25));
      deltaEl.style.transform = 'scale(' + lerp(0.85, 1, deltaP).toFixed(3) + ')';

      for (let i = 0; i < 7; i++) {
        const bp = easeBack(prog(local, 0.15 + i * 0.08, 0.55));
        document.getElementById('bar-' + i).style.transform = 'scaleY(' + Math.max(0.02, bp).toFixed(4) + ')';
      }
      for (let i = 0; i < 3; i++) {
        const mp = easeOut(prog(local, 0.65 + i * 0.16, 0.65));
        document.getElementById('meter-' + i).style.transform = 'scaleX(' + mp.toFixed(4) + ')';
      }
    }

    // --- Act 2 choreography: copy confirmation + QR scan + channels ---
    if (t >= 6.8 && t < 10.3) {
      const local = t - 7.0;
      const copied = local >= 0.85;
      const copyPill = document.getElementById('copy-pill');
      const copyIcon = document.getElementById('copy-icon');
      const copyLabel = document.getElementById('copy-label');
      copyPill.className = copied ? 'copy-pill copied' : 'copy-pill';
      copyIcon.innerHTML = copied ? CHECK_ICON : COPY_ICON;
      copyLabel.textContent = copied ? 'Copiado' : 'Copiar';

      // QR laser sweeps smoothly twice across the QR code
      const sweepP = (local % 1.45) / 1.45;
      const laser = document.getElementById('qr-laser');
      const laserAlpha = Math.sin(sweepP * Math.PI);
      laser.style.opacity = (laserAlpha * 0.95).toFixed(3);
      laser.style.transform = 'translateY(' + (sweepP * QR_TRAVEL).toFixed(2) + 'px)';

      for (let i = 0; i < 3; i++) {
        const cp = easeOut(prog(local, 0.25 + i * 0.2, 0.42));
        const el = document.getElementById('ch-' + i);
        el.style.opacity = cp;
        el.style.transform = 'translateY(' + ((1 - cp) * 20).toFixed(2) + 'px)';
      }
    }

    // --- Act 3 choreography: Fofo gentle float ---
    if (t >= 9.8) {
      const local = t - 10.0;
      const fofo = document.getElementById('cta-fofo');
      const floatY = Math.sin(local * Math.PI * 1.2) * -8;
      fofo.style.transform = 'translateY(' + floatY.toFixed(2) + 'px)';
    }
  };
</script>
</body>
</html>`;
}

async function renderFormat(browser, fmt) {
  const framesDir = path.join("/tmp", `linkmural-video-${fmt.id}`);
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });

  const page = await browser.newPage({
    viewport: { width: fmt.width, height: fmt.height },
    deviceScaleFactor: 1,
  });

  await page.setContent(buildHtml(fmt), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);

  console.log(`Rendering ${TOTAL_FRAMES} frames for ${fmt.id} (${fmt.width}x${fmt.height})...`);

  const previewFrames = new Set([68, 165, 255, 330]);

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const t = f / FPS;
    await page.evaluate((time) => window.renderFrame(time), t);
    const frameFile = path.join(framesDir, `frame_${String(f).padStart(4, "0")}.png`);
    await page.screenshot({ path: frameFile, type: "png" });

    if (previewFrames.has(f)) {
      fs.copyFileSync(
        frameFile,
        path.join(PREVIEWS_DIR, `${fmt.id}_frame_${String(f).padStart(4, "0")}.png`),
      );
    }
  }

  await page.close();

  if (process.argv.includes("--frames-only")) {
    console.log(`Frames ready in ${framesDir}`);
    return;
  }

  const outMp4 = path.join(OUT_DIR, fmt.filename);
  console.log(`Encoding ${outMp4} via macOS AVFoundation H.264...`);
  execFileSync(
    "swift",
    [
      "-module-cache-path",
      "/tmp/swift-cache",
      path.join(__dirname, "encode-mp4.swift"),
      framesDir,
      outMp4,
      String(fmt.width),
      String(fmt.height),
      String(FPS),
    ],
    { stdio: "inherit" },
  );

  fs.rmSync(framesDir, { recursive: true, force: true });
  const sizeMb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`Done: ${outMp4} (${sizeMb} MB)`);
}

function findChromiumExecutable() {
  const defaultPath = chromium.executablePath();
  if (defaultPath && fs.existsSync(defaultPath)) return defaultPath;
  const cacheDir = path.join(os.homedir(), "Library", "Caches", "ms-playwright");
  if (fs.existsSync(cacheDir)) {
    const dirs = fs
      .readdirSync(cacheDir)
      .filter((d) => d.startsWith("chromium_headless_shell-"))
      .sort()
      .reverse();
    for (const d of dirs) {
      const candidate = path.join(
        cacheDir,
        d,
        "chrome-headless-shell-mac-arm64",
        "chrome-headless-shell",
      );
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return undefined;
}

const onlyArg = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
const selectedFormats = onlyArg
  ? FORMATS.filter((f) => f.id === onlyArg)
  : FORMATS;

const executablePath = findChromiumExecutable();
const browser = await chromium.launch({ executablePath });
try {
  for (const fmt of selectedFormats) {
    await renderFormat(browser, fmt);
  }
} finally {
  await browser.close();
}
