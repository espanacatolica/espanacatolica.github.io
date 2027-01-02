// Lee la lista pública (RSS) del canal de YouTube y guarda los 10 últimos vídeos en data/videos.json.
// Sin claves. Si YouTube falla, no toca nada y termina con error: la web sigue con los últimos que tenía.
import { readFileSync, writeFileSync } from "node:fs";
const canal = process.env.CANAL_ID;
if (!/^UC[\w-]{22}$/.test(canal || "")) throw new Error("Falta CANAL_ID (empieza por UC)");
const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${canal}`, destino = "data/videos.json";
let xml = "";
for (let i = 1; i <= 5 && !xml; i++) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    const t = r.ok ? await r.text() : "";
    if (t.includes("<entry>")) xml = t; else console.log(`Intento ${i}: respuesta ${r.status}`);
  } catch (e) { console.log(`Intento ${i}: ${e.message}`); }
  if (!xml && i < 5) await new Promise((s) => setTimeout(s, i * 15000));
}
if (!xml) throw new Error("YouTube no ha dado la lista de vídeos. No se cambia nada.");
const texto = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&");
// Fuera los asteriscos sueltos y los hashtags del final: en la web solo estorban.
const limpia = (s) => texto(s).replace(/\*\*/g, "").replace(/(\s*#[\p{L}\p{N}_]+)+\s*$/u, "").trim();
const videos = xml.split("<entry>").slice(1).map((e) => {
  const saca = (re) => (e.match(re) || [])[1] || "";
  const id = saca(/<yt:videoId>([\w-]{11})<\/yt:videoId>/), original = saca(/<title>([^<]*)<\/title>/);
  return { id, titulo: limpia(original) || texto(original), publicado: saca(/<published>([^<]+)<\/published>/), enlace: `https://www.youtube.com/shorts/${id}`, miniatura: `https://i.ytimg.com/vi/${id}/oardefault.jpg` };
}).filter((v) => v.id && v.titulo && v.publicado).sort((a, b) => b.publicado.localeCompare(a.publicado)).slice(0, 10);
if (!videos.length) throw new Error("La lista ha llegado sin vídeos. No se cambia nada.");
const nuevo = JSON.stringify({ videos }, null, 2) + "\n";
let viejo = ""; try { viejo = readFileSync(destino, "utf8"); } catch {}
if (nuevo === viejo) console.log("Sin vídeos nuevos.");
else { writeFileSync(destino, nuevo); console.log("Guardados:", videos.map((v) => v.titulo).join(" | ")); }
