import { renderToStaticMarkup } from "react-dom/server";
import { Sky } from "../../shared/types";
import { itemArt } from "../components/Garments";
import { OnionMark } from "../components/OnionMark";
import { SkyIcon } from "../components/SkyIcon";
import { Style } from "./styles";

export const APP_URL = "https://onion.tomerchermesh.com";

export interface ShareCard {
  dir: "rtl" | "ltr";
  place: string;
  /** "Now in Tel Aviv" or the day's date */
  when: string;
  temp: string;
  sky: Sky;
  skyName: string;
  iconT: number;
  hi: string;
  lo: string;
  headline: string;
  items: string[];
  style: Style;
  tagline: string;
}

const W = 1080;
const H = 1350;
const INK = "#2A1F17";

/** Draw an SVG (as markup) onto the canvas */
const drawSvg = (ctx: CanvasRenderingContext2D, markup: string, x: number, y: number, w: number, h: number) =>
  new Promise<void>((resolve) => {
    const svg = markup.includes("xmlns=") ? markup : markup.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, x, y, w, h);
      resolve();
    };
    // A piece that won't draw is left out rather than holding up the picture
    img.onerror = () => resolve();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
};

/** The share picture: the forecast where you are and what to wear, with the app's address */
export const drawShareCard = async (card: ShareCard): Promise<Blob | null> => {
  await Promise.all(["400", "500", "700"].map((w) => document.fonts.load(`${w} 40px Rubik`, "אבג abc 123")));
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const rtl = card.dir === "rtl";
  ctx.direction = card.dir;
  // x measured from the reading start: the right edge in Hebrew, the left in English
  const X = (fromStart: number, width = 0) => (rtl ? W - fromStart - width : fromStart);
  const text = (s: string, fromStart: number, y: number, font: string, color = INK, align: CanvasTextAlign = "start") => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(s, align === "start" ? X(fromStart) : fromStart, y);
  };

  ctx.fillStyle = "#F7F1E6";
  ctx.fillRect(0, 0, W, H);

  // Logo
  await drawSvg(ctx, renderToStaticMarkup(<OnionMark size={92} />), X(70, 92), 64, 92, 92);
  text("onion", 70 + 92 + 22, 134, "700 64px Rubik");

  // Where and when
  text(card.when, 70, 250, "500 40px Rubik", "rgba(42,31,23,0.62)");

  // The forecast line
  await drawSvg(
    ctx,
    renderToStaticMarkup(<SkyIcon sky={card.sky} t={card.iconT} />).replace("<svg", `<svg color="${INK}"`),
    X(62, 150),
    300,
    150,
    150,
  );
  ctx.save();
  ctx.direction = "ltr";
  ctx.font = "700 190px Rubik";
  const tempW = ctx.measureText(card.temp).width;
  ctx.fillStyle = INK;
  ctx.textAlign = "left";
  ctx.fillText(card.temp, rtl ? W - 62 - 150 - 30 - tempW : 62 + 150 + 30, 445);
  ctx.restore();
  text(card.skyName, 62 + 150 + 30 + tempW + 34, 375, "700 50px Rubik");
  ctx.save();
  ctx.direction = "ltr";
  text(`↑ ${card.hi}   ↓ ${card.lo}`, rtl ? W - (62 + 150 + 30 + tempW + 34) : 62 + 150 + 30 + tempW + 34, 440, "500 44px Rubik", "rgba(42,31,23,0.7)", rtl ? "right" : "left");
  ctx.restore();

  // The outfit board
  const rows = Math.ceil(card.items.length / 4);
  const tile = 196;
  const gap = 22;
  const boardH = 150 + rows * tile + (rows - 1) * gap + 60;
  const boardY = 520;
  roundRect(ctx, 60, boardY, W - 120, boardH, 48, "#EADFCB");
  text(card.headline, 110, boardY + 108, "700 72px Rubik");
  for (let i = 0; i < card.items.length; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = X(110 + col * (tile + gap), tile);
    const y = boardY + 150 + row * (tile + gap);
    roundRect(ctx, x, y, tile, tile, 36, "rgba(255,249,239,0.75)");
    const markup = renderToStaticMarkup(
      <svg viewBox="0 0 100 100" width="160" height="160">
        {itemArt(card.items[i], card.style, `share-${i}`)}
      </svg>,
    );
    await drawSvg(ctx, markup, x + 18, y + 18, tile - 36, tile - 36);
  }

  // Where to get it
  const footY = Math.max(boardY + boardH + 110, H - 110);
  text(card.tagline, W / 2, footY - 52, "500 40px Rubik", "rgba(42,31,23,0.62)", "center");
  text(APP_URL.replace("https://", ""), W / 2, footY + 6, "700 46px Rubik", "#B4612A", "center");

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
};
