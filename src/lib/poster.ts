import { subjectColor, type LineColor } from "./subject-colors";
import QRCode from "qrcode";
import { LOGO } from "./logo";

/**
 * Images drawn in the tutor's browser (so every language renders properly):
 *  - the link-preview image (1200×630) shown when the page is shared on WhatsApp
 *  - a printable QR poster (A4) and a square poster for WhatsApp status / Instagram
 */
export interface PosterInput {
  name: string;
  headline: string;
  subjects: string; // already joined, e.g. "Maths · Science"
  classes: string; // e.g. "Class 9–10, Class 11–12"
  area: string;
  fee: string | null; // e.g. "₹1,500 – ₹2,500 / month"
  badge: string | null; // a verified stat, e.g. "Students stay 14 months"
  url: string; // https://jukora.in/t/slug
  photoUrl: string | null;
  scanLine: string; // "Scan to see fees and timings, and message on WhatsApp"
}

// Jukora palette: paper, sumi ink, ai indigo, and the vermilion seal for verified proof.
const C = {
  primary: "#2c3c8c",
  soft: "#e0e5f6",
  bg: "#f7f5ef",
  ink: "#141826",
  muted: "#4a4f63",
  success: "#b8361f",
  sealSoft: "#fbe8e3",
  seal: "#e0452b",
  white: "#ffffff",
  yuzu: "#ffc93c",
};
// Subject line colours (match src/lib/subject-colors.ts).
const LINE_HEX: Record<LineColor, string> = {
  yuzu: "#ffc93c",
  matcha: "#4caf6a",
  asagi: "#2fa4c7",
  sakura: "#ff8fb1",
  kuri: "#8a5a3b",
  ai: "#2c3c8c",
  fuji: "#7b5cd6",
  ink: "#141826",
};
const lineHex = (subjects: string) => LINE_HEX[subjectColor(subjects.split(/[,·]/)[0]?.trim())];

/** Printed-sticker box: solid offset ink shadow, then fill with an ink outline. */
function sticker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  line: number,
) {
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.roundRect(x + line * 2, y + line * 2, w, h, r);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = line;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
}
const DISPLAY = `"Zen Maru Gothic", "Noto Sans Kannada", "Noto Sans Devanagari", system-ui, sans-serif`;
const SANS = `"Zen Kaku Gothic New", "Noto Sans Kannada", "Noto Sans Devanagari", system-ui, sans-serif`;

async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load(`900 40px "Zen Maru Gothic"`, "jukora"),
      document.fonts.load(`700 40px "Zen Kaku Gothic New"`),
    ]);
    await document.fonts.ready;
  } catch {
    // fall back to system fonts
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // public storage sends CORS headers; keeps the canvas exportable
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Wrap text to at most maxLines lines within width, adding "…" if cut. Returns the lines. */
export function wrapLines(
  measure: (s: string) => number,
  text: string,
  width: number,
  maxLines: number,
): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const next = cur ? `${cur} ${words[i]}` : words[i]!;
    if (measure(next) <= width || !cur) {
      cur = next;
      continue;
    }
    lines.push(cur);
    cur = words[i]!;
    if (lines.length === maxLines) {
      cur = "";
      const last = lines[maxLines - 1]!;
      let cut = last;
      while (cut && measure(cut + "…") > width) cut = cut.slice(0, -1);
      lines[maxLines - 1] = cut.trimEnd() + "…";
      return lines;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) return lines.slice(0, maxLines);
  return lines;
}

function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  font: string,
  color: string,
  width: number,
  maxLines = 1,
  lh = 1.25,
): number {
  ctx.font = font;
  ctx.fillStyle = color;
  const size = Number(/([\d.]+)px/.exec(font)?.[1] ?? 20);
  const lines = wrapLines((t) => ctx.measureText(t).width, s, width, maxLines);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * lh));
  return y + lines.length * size * lh;
}

async function avatar(
  ctx: CanvasRenderingContext2D,
  input: PosterInput,
  cx: number,
  cy: number,
  r: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = C.soft;
  ctx.fill();
  ctx.clip();
  const img = input.photoUrl ? await loadImage(input.photoUrl) : null;
  if (img) {
    const s = Math.max((2 * r) / img.width, (2 * r) / img.height);
    ctx.drawImage(
      img,
      cx - (img.width * s) / 2,
      cy - (img.height * s) / 2,
      img.width * s,
      img.height * s,
    );
  } else {
    ctx.fillStyle = C.primary;
    ctx.font = `800 ${Math.round(r)}px ${DISPLAY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((input.name.trim()[0] ?? "?").toUpperCase(), cx, cy + r * 0.05);
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
  }
  ctx.restore();
}

function pill(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size: number,
  bg: string,
  fg: string,
) {
  ctx.font = `700 ${size}px ${SANS}`;
  const w = ctx.measureText(s).width + size * 1.4;
  const h = size * 1.9;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.fillText(s, x + size * 0.7, y + h * 0.66);
}

function canvasToBlob(c: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"),
  );
}

/** The Jukora logo (white wordmark, vermilion seal with tick as the j's dot) on the indigo band. `px` sets the size. */
function brand(
  ctx: CanvasRenderingContext2D,
  x: number,
  midY: number,
  px: number,
  align: "left" | "center",
) {
  const [bx, by, bw, bh] = LOGO.box;
  const sc = (px * 1.45) / bh;
  const w = bw * sc;
  const left = align === "center" ? x - w / 2 : x;
  ctx.save();
  ctx.translate(left - bx * sc, midY - (by + bh / 2) * sc);
  ctx.scale(sc, sc);
  ctx.fillStyle = C.white;
  ctx.fill(new Path2D(LOGO.word));
  const s = LOGO.seal;
  ctx.translate(s.cx, s.cy);
  ctx.rotate((s.rotate * Math.PI) / 180);
  ctx.fillStyle = C.seal;
  ctx.beginPath();
  ctx.roundRect(-s.size / 2, -s.size / 2, s.size, s.size, s.size * 0.24);
  ctx.fill();
  const k = (s.size / 24) * 0.66;
  ctx.translate(-12 * k, -12 * k);
  ctx.scale(k, k);
  ctx.strokeStyle = C.white;
  ctx.lineWidth = 3.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(LOGO.tick));
  ctx.restore();
}

/** 1200×630 link-preview image. */
export async function renderOgImage(input: PosterInput): Promise<Blob> {
  await fontsReady();
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 630;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = lineHex(input.subjects);
  ctx.fillRect(0, 0, 28, 530);
  ctx.fillStyle = C.primary;
  ctx.fillRect(0, 530, 1200, 100);
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 524, 1200, 6);
  await avatar(ctx, input, 210, 270, 150);
  let y = 150;
  y = text(ctx, input.name, 420, y, `800 64px ${DISPLAY}`, C.ink, 720, 2, 1.1);
  if (input.headline)
    y = text(ctx, input.headline, 420, y + 14, `500 30px ${SANS}`, C.muted, 720, 2) + 4;
  y = text(
    ctx,
    [input.subjects, input.classes].filter(Boolean).join(" · "),
    420,
    y + 18,
    `700 30px ${SANS}`,
    C.primary,
    720,
    2,
  );
  const meta = [input.area, input.fee].filter(Boolean).join(" · ");
  if (meta) y = text(ctx, meta, 420, y + 10, `600 28px ${SANS}`, C.ink, 720, 1);
  if (input.badge)
    pill(ctx, `✓ ${input.badge}`, 420, Math.min(y + 14, 448), 24, C.sealSoft, C.success);
  brand(ctx, 60, 580, 40, "left");
  ctx.textAlign = "right";
  text(ctx, input.url.replace(/^https?:\/\//, ""), 1140, 592, `600 28px ${SANS}`, C.white, 760);
  ctx.textAlign = "start";
  return canvasToBlob(c);
}

/** Printable poster: "a4" (2480×3508, 300 dpi) or "square" (1080×1080). */
export async function renderPoster(input: PosterInput, format: "a4" | "square"): Promise<Blob> {
  await fontsReady();
  const W = format === "a4" ? 2480 : 1080;
  const H = format === "a4" ? 3508 : 1080;
  const u = W / 1080; // scale unit
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  // Notebook-cover binding in the tutor's main subject colour.
  ctx.fillStyle = lineHex(input.subjects);
  ctx.fillRect(0, 0, 26 * u, H);
  ctx.fillStyle = C.ink;
  ctx.fillRect(26 * u, 0, 5 * u, H);
  const pad = 70 * u;
  const inner = W - pad * 2;

  ctx.textAlign = "center";
  const mid = W / 2;
  let y: number;
  if (format === "a4") {
    // Compact header so the QR code gets most of the page (~10 cm wide when printed).
    await avatar(ctx, input, mid, 190 * u, 100 * u);
    y = 390 * u;
    y = text(ctx, input.name, mid, y, `800 ${80 * u}px ${DISPLAY}`, C.ink, inner, 1);
    y = text(
      ctx,
      input.subjects,
      mid,
      y + 4 * u,
      `800 ${48 * u}px ${DISPLAY}`,
      C.primary,
      inner,
      1,
    );
    const meta = [input.classes, input.area].filter(Boolean).join(" · ");
    if (meta) y = text(ctx, meta, mid, y, `700 ${34 * u}px ${SANS}`, C.ink, inner, 1);
    if (input.fee) y = text(ctx, input.fee, mid, y, `600 ${34 * u}px ${SANS}`, C.muted, inner, 1);
    if (input.badge)
      y = text(
        ctx,
        `✓ ${input.badge}`,
        mid,
        y + 6 * u,
        `700 ${34 * u}px ${SANS}`,
        C.success,
        inner,
        1,
      );
    y += 10 * u;
  } else {
    y = 120 * u;
    y = text(ctx, input.name, mid, y, `800 ${68 * u}px ${DISPLAY}`, C.ink, inner, 1);
    y = text(
      ctx,
      input.subjects,
      mid,
      y + 4 * u,
      `800 ${40 * u}px ${DISPLAY}`,
      C.primary,
      inner,
      1,
    );
    const meta = [input.classes, input.area].filter(Boolean).join(" · ");
    if (meta) y = text(ctx, meta, mid, y, `600 ${32 * u}px ${SANS}`, C.muted, inner, 1);
    y += 20 * u;
  }

  // QR code on a white card.
  const footer = format === "a4" ? 430 * u : 170 * u;
  const qrSize = Math.min(W - pad * 4, H - y - footer);
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, input.url, {
    width: qrSize,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: C.ink, light: C.white },
  });
  const cardPad = 30 * u;
  sticker(
    ctx,
    mid - qrSize / 2 - cardPad,
    y,
    qrSize + cardPad * 2,
    qrSize + cardPad * 2,
    40 * u,
    C.white,
    5 * u,
  );
  ctx.drawImage(qr, mid - qrSize / 2, y + cardPad, qrSize, qrSize);
  y += qrSize + cardPad * 2 + 60 * u;

  y = text(
    ctx,
    input.scanLine,
    mid,
    y,
    `700 ${(format === "a4" ? 46 : 34) * u}px ${SANS}`,
    C.ink,
    inner,
    2,
  );
  text(
    ctx,
    input.url.replace(/^https?:\/\//, ""),
    mid,
    y + 6 * u,
    `600 ${(format === "a4" ? 40 : 30) * u}px ${SANS}`,
    C.primary,
    inner,
    1,
  );
  if (format === "a4") {
    ctx.fillStyle = C.primary;
    ctx.fillRect(0, H - 150 * u, W, 150 * u);
    brand(ctx, mid, H - 75 * u, 56 * u, "center");
  }
  ctx.textAlign = "start";
  return canvasToBlob(c);
}

export function downloadBlob(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
