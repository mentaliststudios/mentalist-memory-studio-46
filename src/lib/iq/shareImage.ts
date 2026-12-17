export interface ShareCard {
  brand: string;
  label: string;
  overall: number;
  band: string;
  rows: { label: string; index: number }[];
  footer: string;
}

const W = 1080;
const H = 1350;
const RED = "#e5384d";

/** Draws the result as a 1080x1350 picture (nothing leaves the browser). */
export function drawShareCard(canvas: HTMLCanvasElement, card: ShareCard): void {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const font = (weight: number, size: number) =>
    `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0b0b10");
  bg.addColorStop(1, "#1a0a10");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 430, 20, W / 2, 430, 520);
  glow.addColorStop(0, "rgba(229,56,77,0.35)");
  glow.addColorStop(1, "rgba(229,56,77,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.fillStyle = RED;
  ctx.font = font(800, 54);
  ctx.fillText(card.brand.toUpperCase(), W / 2, 120);

  ctx.fillStyle = "#b9b9c6";
  ctx.font = font(600, 40);
  ctx.fillText(card.label, W / 2, 230);

  ctx.fillStyle = "#ffffff";
  ctx.font = font(800, 300);
  ctx.fillText(String(card.overall), W / 2, 500);

  ctx.fillStyle = RED;
  ctx.font = font(800, 60);
  ctx.fillText(card.band, W / 2, 600);

  const left = 140;
  const barW = W - left * 2;
  card.rows.forEach((row, i) => {
    const y = 720 + i * (card.rows.length > 5 ? 78 : 100);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = font(700, 36);
    ctx.fillText(row.label, left, y);
    ctx.textAlign = "right";
    ctx.fillText(String(row.index), left + barW, y);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(left, y + 18, barW, 16);
    ctx.fillStyle = RED;
    ctx.fillRect(left, y + 18, (barW * Math.max(0, Math.min(100, row.index))) / 100, 16);
  });

  ctx.textAlign = "center";
  ctx.fillStyle = "#8a8a99";
  ctx.font = font(600, 32);
  ctx.fillText(card.footer, W / 2, H - 80);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
