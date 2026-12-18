import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

/** Generated once at build time (static export). */
export const dynamic = "force-static";

export const alt = `${siteConfig.name}: premium cakes, pastries & bakery in Jaunpur`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public", siteConfig.logo.src));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "70px 80px",
          background: "linear-gradient(135deg, #fffaf1 0%, #f3e2c4 100%)",
          color: "#2a190f",
          fontFamily: "serif",
        }}
      >
        <img src={logoSrc} width={420} height={420} alt="" style={{ borderRadius: 999 }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 24, letterSpacing: 5, color: "#84611c", fontFamily: "sans-serif" }}>{siteConfig.tagline}</div>
          <div style={{ marginTop: 20, fontSize: 60, lineHeight: 1.08 }}>Celebrate Every Moment with Something Sweet.</div>
          <div style={{ marginTop: 28, fontSize: 26, color: "#6e4f3c", fontFamily: "sans-serif" }}>
            Cakes · Mithai Cakes · Cookies & Namkeens
          </div>
          <div style={{ marginTop: 8, fontSize: 26, color: "#6e4f3c", fontFamily: "sans-serif" }}>100% Pure Veg · Jaunpur, Uttar Pradesh</div>
        </div>
      </div>
    ),
    size,
  );
}
