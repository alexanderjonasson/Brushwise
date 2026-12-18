import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { exampleFeedback } from "@/lib/example-feedback";

// The picture shown when a link to Brushwise is shared: the real Be'lakor
// photo from the start page beside the scores it got. Built at build time.
export const alt = "Brushwise: a painted Be'lakor miniature beside its feedback scores, 8 out of 10 overall.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const [body, bodyBold, heavy, photo] = await Promise.all([
  readFile(join(process.cwd(), "assets/fonts/BricolageGrotesque-400-latin.woff")),
  readFile(join(process.cwd(), "assets/fonts/BricolageGrotesque-700-latin.woff")),
  readFile(join(process.cwd(), "assets/fonts/Archivo-ExtraBoldExpanded-latin.woff")),
  readFile(join(process.cwd(), "public/demo/belakor.jpg")),
]);
const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

// The colours from globals.css; the image can't read CSS variables
const bg = "#16120f";
const ink = "#f2ece5";
const muted = "#b5a99c";
const line = "#382e27";
const scoreColour = (score: number) => (score >= 8 ? "#8fd19a" : score >= 5 ? "#e8b660" : "#f0907f");

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: bg, color: ink, fontFamily: "Bricolage Grotesque" }}>
      {/* 902 x 1000 photo, scaled to the full height */}
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img */}
      <img src={photoSrc} width={568} height={630} alt="" style={{ objectFit: "cover" }} />

      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, padding: "0 64px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 800, fontFamily: "Archivo" }}>
          <svg width="56" height="26" viewBox="0 0 30 14">
            <circle cx="7" cy="7" r="6" fill="#0d407f" />
            <circle cx="15" cy="7" r="6" fill="#9a1115" />
            <circle cx="23" cy="7" r="6" fill="#c39e5a" />
          </svg>
          Brushwise
        </div>
        <div style={{ fontSize: 46, fontWeight: 800, fontFamily: "Archivo", lineHeight: 1.08, marginTop: 22 }}>Paint better miniatures, one photo at a time</div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 34 }}>
          <span style={{ fontSize: 64, fontWeight: 800, fontFamily: "Archivo", color: scoreColour(exampleFeedback.overallScore) }}>{exampleFeedback.overallScore}</span>
          <span style={{ fontSize: 22, color: muted }}>out of 10 overall</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 8 }}>
          {exampleFeedback.areas.map(({ area, score }) => (
            <div key={area} style={{ display: "flex", alignItems: "center", gap: 16, height: 40, borderTop: `1px solid ${line}`, fontSize: 22 }}>
              <span style={{ flex: 1, fontWeight: 700 }}>{area}</span>
              {/* The ten score marks from the app */}
              <div style={{ display: "flex", gap: 3 }}>
                {Array.from({ length: 10 }, (_, i) => (
                  <div key={i} style={{ width: 8, height: 14, borderRadius: 1, background: i < score ? scoreColour(score) : line }} />
                ))}
              </div>
              <span style={{ width: 24, textAlign: "right", fontWeight: 700, color: scoreColour(score) }}>{score}</span>
            </div>
          ))}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Bricolage Grotesque", data: body, style: "normal", weight: 400 },
        { name: "Bricolage Grotesque", data: bodyBold, style: "normal", weight: 700 },
        { name: "Archivo", data: heavy, style: "normal", weight: 800 },
      ],
    },
  );
}
