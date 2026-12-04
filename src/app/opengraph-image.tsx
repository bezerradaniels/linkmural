import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "linkmural: todos os seus links, num mural só";

// Brand v2 palette (design/tokens.json). Satori only reads inline styles.
const SURFACE = "#FFFFFF";
const INK = "#17171A";
const INK_MUTED = "#5F5F66";
const ACCENT = "#38BDF8";
const ACCENT_SOFT = "#E0F4FE";
const LILAC_SOFT = "#EFEAFF";

async function asset(path: string) {
  const data = await readFile(join(process.cwd(), path));
  return `data:image/png;base64,${data.toString("base64")}`;
}

export default async function OpenGraphImage() {
  const [logo, fofo] = await Promise.all([
    asset("design/assets/logos/v2/linkmural-logo-principal.png"),
    asset("design/assets/mascote/fofo-base.png"),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: SURFACE,
        color: INK,
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: "-120px",
          top: "-80px",
          width: "640px",
          height: "640px",
          borderRadius: "999px",
          background: ACCENT_SOFT,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: "260px",
          bottom: "-220px",
          width: "380px",
          height: "380px",
          borderRadius: "999px",
          background: LILAC_SOFT,
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "720px",
          padding: "64px 0 64px 72px",
        }}
      >
        <img src={logo} alt="" width={252} height={56} />

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.035em",
            }}
          >
            Todos os seus links, num mural só.
          </div>
          <div style={{ fontSize: "28px", lineHeight: 1.35, color: INK_MUTED }}>
            WhatsApp, agenda, cardápio, Pix e redes num endereço simples.
            Pronto em 3 minutos.
          </div>
        </div>

        <div style={{ display: "flex" }}>
          <span
            style={{
              background: ACCENT,
              color: INK,
              padding: "16px 30px",
              borderRadius: "999px",
              fontSize: "26px",
              fontWeight: 700,
            }}
          >
            linkmural.com/seunegocio
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          flex: 1,
          paddingRight: "40px",
          paddingBottom: "24px",
        }}
      >
        <img src={fofo} alt="" width={420} height={432} />
      </div>
    </div>,
    { ...size },
  );
}
