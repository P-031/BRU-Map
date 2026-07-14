// แปลง Lucide React icon → SVG สำหรับ Google Maps Marker (โหมดที่ไม่มี Map ID)
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

export function lucideIconToSvgInner(Icon, color) {
  const markup = renderToStaticMarkup(
    createElement(Icon, {
      size: 24,
      color,
      strokeWidth: 2,
      absoluteStrokeWidth: true,
    })
  );

  const match = markup.match(/<svg[\s\S]*?>([\s\S]*)<\/svg>/);
  const inner = match?.[1] ?? "";

  // stroke อยู่ที่แท็ก <svg> ของ Lucide — ใส่สีซ้ำที่กลุ่ม <g> เพราะเราตัด <svg> ออก
  return `<g stroke="${color}" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
}
