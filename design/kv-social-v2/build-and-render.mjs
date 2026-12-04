import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const QRCode = require('qrcode');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const OUT_HTML = path.join(__dirname, 'html');
const OUT_PNG = path.join(__dirname, 'png');
const PHOTOS_DIR = path.join(__dirname, 'photos');

fs.mkdirSync(OUT_HTML, { recursive: true });
fs.mkdirSync(OUT_PNG, { recursive: true });

const iconsData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'design', 'icons-v2.json'), 'utf8'),
);

function icon(name, size = 22, color = 'currentColor', strokeWidth = 2) {
  const d = iconsData.icons[name];
  if (!d) throw new Error(`Unknown icon: ${name}`);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

function toDataUri(filePath, mime) {
  const buf = fs.readFileSync(filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

const logoPrincipal = toDataUri(
  path.join(ROOT, 'design', 'assets', 'logos', 'v2', 'linkmural-logo-principal.svg'),
  'image/svg+xml',
);
const logoNegativo = toDataUri(
  path.join(ROOT, 'design', 'assets', 'logos', 'v2', 'linkmural-logo-negativo.svg'),
  'image/svg+xml',
);
const simboloPrincipal = toDataUri(
  path.join(ROOT, 'design', 'assets', 'logos', 'v2', 'linkmural-simbolo-principal.svg'),
  'image/svg+xml',
);
const simboloNegativo = toDataUri(
  path.join(ROOT, 'design', 'assets', 'logos', 'v2', 'linkmural-simbolo-negativo.svg'),
  'image/svg+xml',
);
const fofoCompartilhar = toDataUri(
  path.join(ROOT, 'design', 'assets', 'mascote', 'fofo-compartilhar.png'),
  'image/png',
);

const photo01a = toDataUri(path.join(PHOTOS_DIR, 'kv01a-estetica-airy.jpg'), 'image/jpeg');
const photo01b = toDataUri(path.join(PHOTOS_DIR, 'kv01b-consultora-airy.jpg'), 'image/jpeg');
const photo02a = toDataUri(path.join(PHOTOS_DIR, 'kv02a-padaria-airy.jpg'), 'image/jpeg');
const photo03a = toDataUri(path.join(PHOTOS_DIR, 'kv03a-airy.jpg'), 'image/jpeg');
const photo03b = toDataUri(path.join(PHOTOS_DIR, 'kv03b-estudio-airy.jpg'), 'image/jpeg');

const qrSvgRaw = await QRCode.toString('https://linkmural.com', {
  type: 'svg',
  margin: 0,
  color: { dark: '#17171A', light: '#FFFFFF' },
  errorCorrectionLevel: 'M',
});
const qrDataUri = `data:image/svg+xml;base64,${Buffer.from(qrSvgRaw).toString('base64')}`;

const BASE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1350px;
    overflow: hidden;
    font-family: 'Onest', system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  .canvas {
    width: 1080px;
    height: 1350px;
    position: relative;
    overflow: hidden;
  }
`;

function wrapHtml(title, extraCss, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    ${BASE_CSS}
    ${extraCss}
  </style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`;
}

const pieces = [
  // =========================================================================
  // KV 01A — MURAL VIVO · TEMA A: AQUISIÇÃO / PRODUTO
  // =========================================================================
  {
    id: 'kv01a-mural-vivo-produto',
    title: 'KV 01A — Mural Vivo · Produto',
    css: `
      .canvas {
        background: #F7F7F8;
        padding: 68px 72px 68px;
        display: flex;
        flex-direction: column;
      }
      .top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .logo { height: 46px; width: auto; display: block; }
      .headline {
        margin-top: 44px;
        font-size: 68px;
        font-weight: 600;
        line-height: 1.05;
        letter-spacing: -0.033em;
        color: #17171A;
      }
      .headline .hl { color: #0369A1; }
      .subhead {
        margin-top: 22px;
        font-size: 27px;
        font-weight: 400;
        line-height: 1.38;
        color: #5F5F66;
        max-width: 860px;
      }
      .stage {
        margin-top: 52px;
        position: relative;
        height: 620px;
        width: 100%;
      }
      .photo-frame {
        position: absolute;
        top: 26px;
        left: 92px;
        width: 760px;
        height: 556px;
        border-radius: 28px;
        overflow: hidden;
        background: #E6E6E9;
      }
      .photo-frame img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 18%;
      }
      .card-address {
        position: absolute;
        top: 0;
        left: 0;
        background: #FFFFFF;
        border: 1px solid #E6E6E9;
        border-radius: 22px;
        padding: 18px 24px 18px 18px;
        display: flex;
        align-items: center;
        gap: 16px;
        box-shadow: 0 18px 42px rgba(23, 23, 26, 0.11);
      }
      .card-address .mark {
        width: 46px;
        height: 46px;
        display: block;
      }
      .card-address .biz {
        font-size: 20px;
        font-weight: 600;
        color: #17171A;
        letter-spacing: -0.015em;
        line-height: 1.2;
      }
      .card-address .url {
        margin-top: 2px;
        font-size: 17px;
        font-weight: 500;
        color: #0369A1;
        line-height: 1.2;
      }
      .card-links {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 392px;
        background: #FFFFFF;
        border: 1px solid #E6E6E9;
        border-radius: 24px;
        padding: 20px;
        box-shadow: 0 20px 48px rgba(23, 23, 26, 0.13);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .mural-btn-primary {
        background: #38BDF8;
        color: #17171A;
        border-radius: 16px;
        padding: 16px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 19px;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
      .mural-btn-secondary {
        background: #F7F7F8;
        border: 1px solid #E6E6E9;
        color: #17171A;
        border-radius: 16px;
        padding: 13px 18px 13px 13px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 19px;
        font-weight: 500;
        letter-spacing: -0.01em;
      }
      .btn-left {
        display: flex;
        align-items: center;
        gap: 13px;
      }
      .icon-chip-peach {
        width: 38px;
        height: 38px;
        border-radius: 11px;
        background: #FFEDE4;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #17171A;
      }
      .footer {
        margin-top: auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .cta-pill {
        background: #0277B6;
        color: #FFFFFF;
        border-radius: 9999px;
        padding: 22px 36px;
        font-size: 23px;
        font-weight: 600;
        letter-spacing: -0.01em;
        display: inline-flex;
        align-items: center;
        gap: 12px;
      }
      .foot-note {
        font-size: 21px;
        font-weight: 500;
        color: #5F5F66;
      }
    `,
    body: `
      <div class="canvas">
        <div class="top-bar">
          <img class="logo" src="${logoPrincipal}" alt="linkmural" />
        </div>
        <h1 class="headline">
          Todos os links do<br/>seu negócio<br/><span class="hl">num mural só.</span>
        </h1>
        <p class="subhead">WhatsApp, agenda, mapa e catálogo em um só endereço.</p>
        <div class="stage">
          <div class="photo-frame">
            <img src="${photo01a}" alt="Dona de clínica em seu estúdio" />
          </div>
          <div class="card-address">
            <img class="mark" src="${simboloPrincipal}" alt="" />
            <div>
              <div class="biz">Clínica Aurora</div>
              <div class="url">linkmural.com/clinicaaurora</div>
            </div>
          </div>
          <div class="card-links">
            <div class="mural-btn-primary">
              <span class="btn-left">${icon('calendar', 22, '#17171A')} Agendar horário</span>
              ${icon('chevron', 20, '#17171A')}
            </div>
            <div class="mural-btn-secondary">
              <span class="btn-left">
                <span class="icon-chip-peach">${icon('chat', 20, '#17171A')}</span>
                Chamar no WhatsApp
              </span>
              ${icon('chevron', 20, '#5F5F66')}
            </div>
          </div>
        </div>
        <div class="footer">
          <div class="cta-pill">Criar página grátis ${icon('arrow', 22, '#FFFFFF')}</div>
          <div class="foot-note">Grátis e sem cartão de crédito.</div>
        </div>
      </div>
    `,
  },

  // =========================================================================
  // KV 01B — MURAL VIVO · TEMA B: EDUCATIVO / DICA DE CONTEÚDO
  // =========================================================================
  {
    id: 'kv01b-mural-vivo-dica',
    title: 'KV 01B — Mural Vivo · Educativo',
    css: `
      .canvas {
        background: #F7F7F8;
        padding: 68px 72px 68px;
        display: flex;
        flex-direction: column;
      }
      .top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .logo { height: 46px; width: auto; display: block; }
      .series-tag {
        background: #EFEAFF;
        color: #17171A;
        border-radius: 9999px;
        padding: 12px 24px;
        font-size: 19px;
        font-weight: 500;
        letter-spacing: -0.01em;
      }
      .headline {
        margin-top: 44px;
        font-size: 64px;
        font-weight: 600;
        line-height: 1.06;
        letter-spacing: -0.032em;
        color: #17171A;
      }
      .headline .hl { color: #0369A1; }
      .stage {
        margin-top: 48px;
        position: relative;
        height: 716px;
        width: 100%;
      }
      .photo-frame {
        position: absolute;
        top: 0;
        right: 0;
        width: 790px;
        height: 540px;
        border-radius: 28px;
        overflow: hidden;
        background: #E6E6E9;
      }
      .photo-frame img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 54% 18%;
      }
      .card-guide {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 636px;
        background: #FFFFFF;
        border: 1px solid #E6E6E9;
        border-radius: 26px;
        padding: 30px 32px;
        box-shadow: 0 20px 48px rgba(23, 23, 26, 0.12);
      }
      .guide-title {
        font-size: 18px;
        font-weight: 600;
        color: #5F5F66;
        letter-spacing: -0.01em;
        margin-bottom: 20px;
      }
      .guide-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .guide-row {
        display: flex;
        align-items: center;
        gap: 18px;
        padding-bottom: 16px;
        border-bottom: 1px solid #E6E6E9;
      }
      .guide-row:last-child {
        padding-bottom: 0;
        border-bottom: none;
      }
      .bar-wrap {
        width: 56px;
        display: flex;
        align-items: center;
        flex-shrink: 0;
      }
      .bar {
        height: 13px;
        border-radius: 9999px;
      }
      .bar-1 { width: 54px; background: #38BDF8; }
      .bar-2 { width: 42px; background: #B9A4FF; }
      .bar-3 { width: 30px; background: #FFB08A; }
      .step-text {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .step-main {
        font-size: 21px;
        font-weight: 600;
        color: #17171A;
        letter-spacing: -0.015em;
      }
      .step-sub {
        font-size: 18px;
        font-weight: 400;
        color: #5F5F66;
      }
      .footer {
        margin-top: auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 12px;
      }
      .save-hint {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        font-size: 22px;
        font-weight: 600;
        color: #17171A;
        letter-spacing: -0.015em;
      }
      .domain {
        font-size: 21px;
        font-weight: 500;
        color: #5F5F66;
      }
    `,
    body: `
      <div class="canvas">
        <div class="top-bar">
          <img class="logo" src="${logoPrincipal}" alt="linkmural" />
          <div class="series-tag">Dica de organização</div>
        </div>
        <h1 class="headline">
          <span class="hl">3 links</span> que não podem<br/>faltar na bio da<br/>sua empresa.
        </h1>
        <div class="stage">
          <div class="photo-frame">
            <img src="${photo01b}" alt="Profissional em seu escritório" />
          </div>
          <div class="card-guide">
            <div class="guide-title">Da ação mais importante até o endereço</div>
            <div class="guide-list">
              <div class="guide-row">
                <div class="bar-wrap"><div class="bar bar-1"></div></div>
                <div class="step-text">
                  <div class="step-main">1. Ação principal no topo</div>
                  <div class="step-sub">WhatsApp direto ou agendamento</div>
                </div>
              </div>
              <div class="guide-row">
                <div class="bar-wrap"><div class="bar bar-2"></div></div>
                <div class="step-text">
                  <div class="step-main">2. O que você oferece</div>
                  <div class="step-sub">Serviços, catálogo ou cardápio</div>
                </div>
              </div>
              <div class="guide-row">
                <div class="bar-wrap"><div class="bar bar-3"></div></div>
                <div class="step-text">
                  <div class="step-main">3. Como chegar e confiar</div>
                  <div class="step-sub">Mapa e avaliações de clientes</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="footer">
          <div class="save-hint">${icon('mural', 24, '#0369A1')} Salve para montar sua página</div>
          <div class="domain">linkmural.com</div>
        </div>
      </div>
    `,
  },

  // =========================================================================
  // KV 02A — PASTA DO NEGÓCIO · TEMA A: NICHO / NEGÓCIO LOCAL
  // =========================================================================
  {
    id: 'kv02a-pasta-negocio-local',
    title: 'KV 02A — Pasta do Negócio · Local',
    css: `
      .canvas {
        background: #FFFFFF;
        padding: 60px 60px 60px;
        display: flex;
        flex-direction: column;
      }
      .folder-group {
        display: flex;
        flex-direction: column;
      }
      .folder-tab-row {
        display: flex;
        align-items: flex-end;
      }
      .folder-tab {
        background: #38BDF8;
        color: #17171A;
        border-radius: 24px 24px 0 0;
        padding: 20px 34px 18px 28px;
        display: inline-flex;
        align-items: center;
        gap: 13px;
        font-size: 25px;
        font-weight: 600;
        letter-spacing: -0.015em;
        position: relative;
      }
      .tab-fillet {
        width: 28px;
        height: 28px;
        background: radial-gradient(circle at 100% 0%, transparent 28px, #38BDF8 28.5px);
        flex-shrink: 0;
      }
      .photo-card {
        width: 100%;
        height: 752px;
        border-radius: 0 28px 28px 28px;
        overflow: hidden;
        background: #F7F7F8;
      }
      .photo-card img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 56% 22%;
      }
      .bottom-card {
        margin-top: 28px;
        flex: 1;
        background: #F7F7F8;
        border: 1px solid #E6E6E9;
        border-radius: 28px;
        padding: 48px 50px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .headline {
        font-size: 52px;
        font-weight: 600;
        line-height: 1.1;
        letter-spacing: -0.03em;
        color: #17171A;
        max-width: 760px;
      }
      .bottom-row {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
      }
      .link-cta {
        font-size: 25px;
        font-weight: 600;
        color: #0369A1;
        letter-spacing: -0.015em;
        border-bottom: 2.5px solid #0369A1;
        padding-bottom: 4px;
      }
      .logo { height: 46px; width: auto; display: block; }
    `,
    body: `
      <div class="canvas">
        <div class="folder-group">
          <div class="folder-tab-row">
            <div class="folder-tab">${icon('menu', 25, '#17171A')} Para padarias e cafés</div>
            <div class="tab-fillet"></div>
          </div>
          <div class="photo-card">
            <img src="${photo02a}" alt="Dono de padaria atendendo cliente no balcão" />
          </div>
        </div>
        <div class="bottom-card">
          <h1 class="headline">
            Cardápio, WhatsApp e<br/>endereço num só lugar.
          </h1>
          <div class="bottom-row">
            <div class="link-cta">linkmural.com/padariadoze</div>
            <img class="logo" src="${logoPrincipal}" alt="linkmural" />
          </div>
        </div>
      </div>
    `,
  },

  // =========================================================================
  // KV 02B — PASTA DO NEGÓCIO · TEMA B: RECURSO DO PRODUTO + MASCOTE FOFO
  // =========================================================================
  {
    id: 'kv02b-pasta-recurso-fofo',
    title: 'KV 02B — Pasta do Negócio · Fofo & QR Code',
    css: `
      .canvas {
        background: #FFFFFF;
        padding: 60px 60px 60px;
        display: flex;
        flex-direction: column;
      }
      .folder-group {
        display: flex;
        flex-direction: column;
      }
      .folder-tab-row {
        display: flex;
        align-items: flex-end;
      }
      .folder-tab {
        background: #17171A;
        color: #FFFFFF;
        border-radius: 24px 24px 0 0;
        padding: 20px 34px 18px 28px;
        display: inline-flex;
        align-items: center;
        gap: 13px;
        font-size: 25px;
        font-weight: 600;
        letter-spacing: -0.015em;
      }
      .tab-fillet {
        width: 28px;
        height: 28px;
        background: radial-gradient(circle at 100% 0%, transparent 28px, #17171A 28.5px);
        flex-shrink: 0;
      }
      .butter-stage {
        width: 100%;
        height: 752px;
        border-radius: 0 28px 28px 28px;
        background: #FFF3D1;
        padding: 52px 54px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 32px;
      }
      .fofo-wrap {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .fofo-img {
        width: 440px;
        height: auto;
        display: block;
      }
      .qr-stand {
        width: 376px;
        background: #FFFFFF;
        border: 1px solid #E6E6E9;
        border-radius: 28px;
        padding: 34px 32px 30px;
        box-shadow: 0 20px 46px rgba(23, 23, 26, 0.08);
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        flex-shrink: 0;
      }
      .qr-brand-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 24px;
      }
      .qr-brand-row img { width: 34px; height: 34px; }
      .qr-brand-row span {
        font-size: 22px;
        font-weight: 600;
        color: #17171A;
        letter-spacing: -0.02em;
      }
      .qr-box {
        width: 220px;
        height: 220px;
        padding: 16px;
        border-radius: 20px;
        border: 1px solid #E6E6E9;
        background: #FFFFFF;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .qr-box img {
        width: 100%;
        height: 100%;
        display: block;
      }
      .qr-caption {
        margin-top: 22px;
        font-size: 18px;
        font-weight: 500;
        color: #5F5F66;
      }
      .qr-pill {
        margin-top: 12px;
        background: #E0F4FE;
        color: #0369A1;
        border-radius: 9999px;
        padding: 9px 18px;
        font-size: 17px;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
      .bottom-card {
        margin-top: 28px;
        flex: 1;
        background: #F7F7F8;
        border: 1px solid #E6E6E9;
        border-radius: 28px;
        padding: 46px 50px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .headline {
        font-size: 50px;
        font-weight: 600;
        line-height: 1.1;
        letter-spacing: -0.03em;
        color: #17171A;
        max-width: 780px;
      }
      .bottom-row {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 24px;
      }
      .sub-copy {
        font-size: 22px;
        font-weight: 400;
        color: #5F5F66;
        line-height: 1.35;
      }
      .logo { height: 46px; width: auto; display: block; flex-shrink: 0; }
    `,
    body: `
      <div class="canvas">
        <div class="folder-group">
          <div class="folder-tab-row">
            <div class="folder-tab">${icon('qr', 25, '#FFFFFF')} Recurso do Linkmural</div>
            <div class="tab-fillet"></div>
          </div>
          <div class="butter-stage">
            <div class="fofo-wrap">
              <img class="fofo-img" src="${fofoCompartilhar}" alt="Mascote Fofo compartilhando o Muralzinho" />
            </div>
            <div class="qr-stand">
              <div class="qr-brand-row">
                <img src="${simboloPrincipal}" alt="" />
                <span>Padaria Doze</span>
              </div>
              <div class="qr-box">
                <img src="${qrDataUri}" alt="QR Code para linkmural.com" />
              </div>
              <div class="qr-caption">Aponte a câmera no balcão</div>
              <div class="qr-pill">linkmural.com/padariadoze</div>
            </div>
          </div>
        </div>
        <div class="bottom-card">
          <h1 class="headline">
            Do balcão da loja direto<br/>para o seu WhatsApp.
          </h1>
          <div class="bottom-row">
            <div class="sub-copy">Baixe o QR Code pronto para imprimir.</div>
            <img class="logo" src="${logoPrincipal}" alt="linkmural" />
          </div>
        </div>
      </div>
    `,
  },

  // =========================================================================
  // KV 03A — CENA PLENA · TEMA A: INSTITUCIONAL (NOVA DIREÇÃO AIRY HIGH-KEY)
  // =========================================================================
  {
    id: 'kv03a-cena-plena-institucional',
    title: 'KV 03A — Cena Plena · Institucional',
    css: `
      .canvas {
        background: #F7F7F8;
      }
      .bg-photo {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 52% 16%;
      }
      .light-veil {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          180deg,
          rgba(247, 247, 248, 0.72) 0%,
          rgba(247, 247, 248, 0.36) 24%,
          rgba(247, 247, 248, 0) 42%,
          rgba(23, 23, 26, 0.06) 100%
        );
      }
      .content {
        position: relative;
        z-index: 2;
        height: 100%;
        padding: 68px 72px 60px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .logo { height: 46px; width: auto; display: block; }
      .headline {
        margin-top: 38px;
        font-size: 68px;
        font-weight: 600;
        line-height: 1.05;
        letter-spacing: -0.033em;
        color: #17171A;
        max-width: 820px;
      }
      .headline .hl { color: #0369A1; }
      .subhead {
        margin-top: 18px;
        font-size: 27px;
        font-weight: 400;
        line-height: 1.35;
        color: #2C2C31;
      }
      .cards-stack {
        position: relative;
        height: 386px;
        width: 100%;
      }
      .card-metrics {
        position: absolute;
        top: 0;
        left: 0;
        width: 468px;
        z-index: 1;
        background: rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(18px);
        border: 1px solid #E6E6E9;
        border-radius: 24px;
        padding: 22px 26px 40px;
        box-shadow: 0 18px 42px rgba(23, 23, 26, 0.12);
      }
      .metrics-head {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 16px;
        font-weight: 600;
        color: #5F5F66;
        margin-bottom: 16px;
      }
      .metric-bars {
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      .metric-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .metric-label {
        width: 118px;
        font-size: 16px;
        font-weight: 500;
        color: #17171A;
      }
      .metric-track {
        flex: 1;
        height: 9px;
        background: rgba(23, 23, 26, 0.08);
        border-radius: 9999px;
        overflow: hidden;
      }
      .metric-fill {
        height: 100%;
        border-radius: 9999px;
      }
      .metric-val {
        width: 42px;
        text-align: right;
        font-size: 16px;
        font-weight: 700;
        color: #17171A;
      }
      .card-mural {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 556px;
        z-index: 2;
        background: #FFFFFF;
        border: 1px solid #E6E6E9;
        border-radius: 26px;
        padding: 24px 26px;
        box-shadow: 0 22px 52px rgba(23, 23, 26, 0.16);
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .mural-header {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .mural-header img { width: 36px; height: 36px; }
      .mural-name {
        font-size: 21px;
        font-weight: 600;
        color: #17171A;
        letter-spacing: -0.02em;
        line-height: 1.15;
      }
      .mural-slug {
        font-size: 16px;
        font-weight: 500;
        color: #0369A1;
        margin-top: 2px;
      }
      .mural-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .act-primary {
        background: #38BDF8;
        color: #17171A;
        border-radius: 14px;
        padding: 14px 18px;
        font-size: 18px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .act-secondary {
        background: #F7F7F8;
        border: 1px solid #E6E6E9;
        color: #17171A;
        border-radius: 14px;
        padding: 13px 18px;
        font-size: 18px;
        font-weight: 500;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .act-left {
        display: flex;
        align-items: center;
        gap: 11px;
      }
    `,
    body: `
      <div class="canvas">
        <img class="bg-photo" src="${photo03a}" alt="Empreendedor em sua loja clara e iluminada" />
        <div class="light-veil"></div>
        <div class="content">
          <div>
            <img class="logo" src="${logoPrincipal}" alt="linkmural" />
            <h1 class="headline">Feito para quem toca<br/><span class="hl">o próprio negócio.</span></h1>
            <p class="subhead">Sua página no ar em menos de 3 minutos.</p>
          </div>
          <div class="cards-stack">
            <div class="card-metrics">
              <div class="metrics-head">${icon('chart', 18, '#17171A')} Cliques da semana</div>
              <div class="metric-bars">
                <div class="metric-row">
                  <div class="metric-label">WhatsApp</div>
                  <div class="metric-track"><div class="metric-fill" style="width:64%; background:#38BDF8;"></div></div>
                  <div class="metric-val">64%</div>
                </div>
                <div class="metric-row">
                  <div class="metric-label">Catálogo</div>
                  <div class="metric-track"><div class="metric-fill" style="width:24%; background:#B9A4FF;"></div></div>
                  <div class="metric-val">24%</div>
                </div>
                <div class="metric-row">
                  <div class="metric-label">Como chegar</div>
                  <div class="metric-track"><div class="metric-fill" style="width:12%; background:#FFB08A;"></div></div>
                  <div class="metric-val">12%</div>
                </div>
              </div>
            </div>
            <div class="card-mural">
              <div class="mural-header">
                <img src="${simboloPrincipal}" alt="" />
                <div>
                  <div class="mural-name">Casa Brisa</div>
                  <div class="mural-slug">linkmural.com/casabrisa</div>
                </div>
              </div>
              <div class="mural-actions">
                <div class="act-primary">
                  <span class="act-left">${icon('bag', 20, '#17171A')} Ver catálogo</span>
                  ${icon('chevron', 18, '#17171A')}
                </div>
                <div class="act-secondary">
                  <span class="act-left">${icon('chat', 20, '#17171A')} Pedir pelo WhatsApp</span>
                  ${icon('chevron', 18, '#5F5F66')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
  },

  // =========================================================================
  // KV 03B — CENA PLENA · TEMA B: CONVERSÃO / SERVIÇOS (NOVA DIREÇÃO AIRY HIGH-KEY)
  // =========================================================================
  {
    id: 'kv03b-cena-plena-servicos',
    title: 'KV 03B — Cena Plena · Serviços & Agenda',
    css: `
      .canvas {
        background: #F7F7F8;
      }
      .bg-photo {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 62% 16%;
      }
      .light-veil {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          180deg,
          rgba(247, 247, 248, 0.72) 0%,
          rgba(247, 247, 248, 0.34) 24%,
          rgba(247, 247, 248, 0) 42%,
          rgba(23, 23, 26, 0.05) 100%
        );
      }
      .content {
        position: relative;
        z-index: 2;
        height: 100%;
        padding: 68px 72px 60px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .logo { height: 46px; width: auto; display: block; }
      .headline {
        margin-top: 38px;
        font-size: 66px;
        font-weight: 600;
        line-height: 1.06;
        letter-spacing: -0.033em;
        color: #17171A;
        max-width: 840px;
      }
      .headline .hl { color: #0369A1; }
      .subhead {
        margin-top: 18px;
        font-size: 27px;
        font-weight: 400;
        line-height: 1.35;
        color: #2C2C31;
        max-width: 820px;
      }
      .bottom-showcase {
        width: 492px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .slug-pill {
        align-self: flex-start;
        display: inline-flex;
        align-items: center;
        gap: 11px;
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(14px);
        border: 1px solid #E6E6E9;
        border-radius: 9999px;
        padding: 11px 20px 11px 13px;
        color: #17171A;
        font-size: 18px;
        font-weight: 600;
        letter-spacing: -0.015em;
        box-shadow: 0 12px 28px rgba(23, 23, 26, 0.09);
      }
      .slug-pill img { width: 28px; height: 28px; display: block; }
      .card-agenda {
        background: #FFFFFF;
        border: 1px solid #E6E6E9;
        border-radius: 26px;
        padding: 26px 26px;
        box-shadow: 0 22px 52px rgba(23, 23, 26, 0.14);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .studio-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 10px;
      }
      .studio-name {
        font-size: 22px;
        font-weight: 600;
        color: #17171A;
        letter-spacing: -0.02em;
      }
      .studio-meta {
        font-size: 16px;
        font-weight: 400;
        color: #5F5F66;
        margin-top: 2px;
      }
      .link-primary {
        background: #38BDF8;
        color: #17171A;
        border-radius: 16px;
        padding: 16px 20px;
        font-size: 19px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .link-secondary {
        background: #F7F7F8;
        border: 1px solid #E6E6E9;
        color: #17171A;
        border-radius: 16px;
        padding: 15px 20px;
        font-size: 19px;
        font-weight: 500;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .link-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }
    `,
    body: `
      <div class="canvas">
        <img class="bg-photo" src="${photo03b}" alt="Professora em estúdio de pilates claro e iluminado" />
        <div class="light-veil"></div>
        <div class="content">
          <div>
            <img class="logo" src="${logoPrincipal}" alt="linkmural" />
            <h1 class="headline">Menos conversa solta.<br/><span class="hl">Mais horários marcados.</span></h1>
            <p class="subhead">Agenda, planos e endereço num só lugar.</p>
          </div>
          <div class="bottom-showcase">
            <div class="slug-pill">
              <img src="${simboloPrincipal}" alt="" />
              <span>linkmural.com/estudiomovimento</span>
            </div>
            <div class="card-agenda">
              <div class="studio-head">
                <div>
                  <div class="studio-name">Estúdio Movimento</div>
                  <div class="studio-meta">Pilates e treino funcional · Pinheiros</div>
                </div>
              </div>
              <div class="link-primary">
                <span class="link-left">${icon('calendar', 21, '#17171A')} Agendar aula experimental</span>
                ${icon('chevron', 19, '#17171A')}
              </div>
              <div class="link-secondary">
                <span class="link-left">${icon('clock', 21, '#17171A')} Planos e horários</span>
                ${icon('chevron', 19, '#5F5F66')}
              </div>
              <div class="link-secondary">
                <span class="link-left">${icon('pin', 21, '#17171A')} Como chegar</span>
                ${icon('chevron', 19, '#5F5F66')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
  },
];

for (const p of pieces) {
  const html = wrapHtml(p.title, p.css, p.body);
  fs.writeFileSync(path.join(OUT_HTML, `${p.id}.html`), html, 'utf8');
}

let browser;
for (const channel of ['chrome', 'msedge', undefined]) {
  try {
    browser = await chromium.launch(channel ? { channel } : {});
    console.log(`Launched browser via channel: ${channel ?? 'default'}`);
    break;
  } catch (err) {
    if (!channel) throw err;
  }
}
const context = await browser.newContext({
  viewport: { width: 1080, height: 1350 },
  deviceScaleFactor: 1,
});

for (const p of pieces) {
  const page = await context.newPage();
  const fileUrl = `file:///${path.join(OUT_HTML, `${p.id}.html`).replace(/\\/g, '/')}`;
  await page.goto(fileUrl, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const loadedFonts = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family}:${f.weight}`),
  );
  const outPath = path.join(OUT_PNG, `${p.id}.png`);
  await page.screenshot({ path: outPath, type: 'png' });
  await page.close();
  console.log(`Rendered ${p.id}.png | fonts: ${[...new Set(loadedFonts)].join(', ')}`);
}

await browser.close();
