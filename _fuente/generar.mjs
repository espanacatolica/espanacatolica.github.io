// Crea las páginas de los vídeos, «Hoy», el mapa para Google y data/*.json.  Uso: node _fuente/generar.mjs
// Vídeo nuevo: se añade a historias.mjs (con su id de YouTube) y se vuelve a ejecutar.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
import { historias } from "./historias.mjs";
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), URL_ = "https://espanacatolica.github.io";
const M = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const e = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const escribe = (f, t) => { f = path.join(RAIZ, f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const fechas = JSON.parse(fs.readFileSync(path.join(RAIZ, "_fuente/fechas.json"), "utf8")); // id -> [publicado, segundos]
const H = historias.filter(h => h.id).sort((a, b) => (fechas[b.id]?.[0] || "9").localeCompare(fechas[a.id]?.[0] || "9"));
const dia = k => { const [m, d] = k.split("-").map(Number); return `${d} de ${M[m - 1]}`; };
const mini = id => `https://i.ytimg.com/vi/${id}/oardefault.jpg`, alt = id => `this.onerror=null;this.src='https://i.ytimg.com/vi/${id}/hqdefault.jpg'`;
const REDES = `<a class="ic" href="https://www.instagram.com/espanacatolica/" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor"/></svg></a><a class="ic" href="https://www.tiktok.com/@espanacatolica" aria-label="TikTok"><svg viewBox="0 0 24 24"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M14 3c.5 3 2.5 4.8 5.5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></a><a class="ic" href="https://www.youtube.com/@CatolicaEspa%C3%B1a" aria-label="YouTube"><svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor"/><path d="M10 9l5 3-5 3z" fill="#15100c"/></svg></a>`;
function pagina({ ruta, titulo, desc, img = "/img/compartir.jpg", tipo = "website", activo, cuerpo, ld, script = "" }) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)} · España Católica</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${URL_}${ruta}">
<meta property="og:type" content="${tipo}"><meta property="og:site_name" content="España Católica"><meta property="og:locale" content="es_ES">
<meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${URL_}${ruta}">
<meta property="og:image" content="${URL_}${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#15100c">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/img/icono-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="/img/icono-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=Instrument+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/paginas.css">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n` : ""}</head>
<body>
<nav class="nav" aria-label="Principal"><a class="marca" href="/"><svg viewBox="0 0 16 22" aria-hidden="true"><path d="M6 0h4v6h6v4h-6v12H6V10H0V6h6z" fill="#CDA557"/></svg>España Católica</a><div class="iconos">${REDES}</div></nav>
<ul class="sub">${[["/", "Inicio"], ["/videos/", "Vídeos"], ["/hoy/", "Hoy"], ["/#mapa", "Mapa"], ["/tienda/", "Tienda"]].map(([u, n]) => `<li><a href="${u}"${u === activo ? ' aria-current="page"' : ""}>${n}</a></li>`).join("")}</ul>
<main class="wrap">
${cuerpo}
</main>
<footer><p class="fell">España Católica</p><p>Un vídeo nuevo cada día. ¿Conoces una historia de tu pueblo? Cuéntanosla.</p><div class="ctas"><a class="cta prim" href="https://www.instagram.com/espanacatolica/">Instagram</a><a class="cta sec" href="https://www.tiktok.com/@espanacatolica">TikTok</a><a class="cta sec" href="https://www.youtube.com/@CatolicaEspa%C3%B1a">YouTube</a></div></footer>
${script}<script data-goatcounter="https://nicomolina.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
`;
}
const tarjeta = h => `<a class="vid" data-tema="${e(h.tema)}" href="/videos/${h.slug}/"><img src="${mini(h.id)}" onerror="${alt(h.id)}" alt="" loading="lazy" width="405" height="720"><div class="txt"><span class="num">${e(h.tema)}</span><h3>${e(h.t)}</h3></div></a>`;

// ---------- una página por vídeo ----------
for (const h of H) {
  const ruta = `/videos/${h.slug}/`, img = `/img/videos/${h.slug}.jpg`, [pub, seg] = fechas[h.id] || [];
  const otras = [...H.filter(x => x !== h && x.tema === h.tema), ...H.filter(x => x !== h && x.tema !== h.tema)].slice(0, 4);
  const wa = `https://wa.me/?text=${encodeURIComponent(`${h.t} ${URL_}${ruta}`)}`;
  const ld = { "@context": "https://schema.org", "@type": "VideoObject", name: h.t, description: h.d, thumbnailUrl: [`${URL_}${img}`, mini(h.id)], uploadDate: pub, duration: seg ? `PT${seg}S` : undefined, embedUrl: `https://www.youtube.com/embed/${h.id}`, url: URL_ + ruta, inLanguage: "es" };
  escribe(`videos/${h.slug}/index.html`, pagina({ ruta, titulo: h.t, desc: h.d, img, tipo: "article", activo: "/videos/", ld: pub ? ld : null, cuerpo: `<article class="historia">
<header><p class="migas"><a href="/videos/">Vídeos</a> · ${e(h.tema)}</p><h1>${e(h.t)}</h1><p class="entrada">${e(h.d)}</p></header>
<div class="lado"><a class="play" id="play" data-id="${h.id}" href="https://www.youtube.com/shorts/${h.id}"><img src="${mini(h.id)}" onerror="${alt(h.id)}" alt="" width="405" height="720"><span class="boton-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>Ver el vídeo</span></a></div>
<div class="texto">
${h.p.map(p => `<p>${e(p)}</p>`).join("\n")}
${h.nota ? `<p class="nota">${e(h.nota)}</p>\n` : ""}${h.fecha ? `<p class="nota">Su día: <a href="/hoy/#d${h.fecha}">${dia(h.fecha)}</a>.</p>\n` : ""}<div class="ctas izq"><a class="cta prim" href="${wa}">Enviar por WhatsApp</a><button class="cta sec" id="copiar" type="button">Copiar enlace</button></div>
<section class="fuentes"><h2>De dónde sale</h2><ul>${h.f.map(([n, u]) => `<li>${u ? `<a href="${e(u)}" rel="noopener">${e(n)}</a>` : e(n)}</li>`).join("")}</ul></section>
</div>
</article>
<section class="mas"><h2>Más historias</h2><div class="vids">${otras.map(tarjeta).join("")}</div></section>`,
    script: `<script>
const p=document.getElementById("play");p.onclick=ev=>{if(ev.metaKey||ev.ctrlKey)return;ev.preventDefault();const f=document.createElement("iframe");f.src="https://www.youtube-nocookie.com/embed/"+p.dataset.id+"?autoplay=1&playsinline=1&rel=0";f.title=document.querySelector("h1").textContent;f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.referrerPolicy="strict-origin-when-cross-origin";f.allowFullscreen=true;p.replaceWith(f);};
const c=document.getElementById("copiar");c.onclick=()=>navigator.clipboard.writeText(document.querySelector("link[rel=canonical]").href).then(()=>{c.textContent="Copiado";setTimeout(()=>c.textContent="Copiar enlace",2000);});
</script>
` }));
}
// ---------- todos los vídeos ----------
const temas = [...new Set(H.map(h => h.tema))];
escribe("videos/index.html", pagina({ ruta: "/videos/", titulo: "Todos los vídeos", desc: "Cada vídeo de España Católica con su historia escrita y sus fuentes: santos, milagros, batallas y tradiciones.", activo: "/videos/",
  cuerpo: `<header class="cab"><h1>Todos los vídeos</h1><p class="entrada">Cada uno con su historia escrita y de dónde sale.</p><div class="chips" id="temas"><button class="chip" type="button" aria-pressed="true">Todos</button>${temas.map(t => `<button class="chip" type="button" aria-pressed="false">${e(t)}</button>`).join("")}</div></header>
<div class="vids" id="lista">${H.map(tarjeta).join("\n")}</div>`,
  script: `<script>
const B=[...document.querySelectorAll("#temas .chip")];B.forEach((b,i)=>b.onclick=()=>{B.forEach(x=>x.setAttribute("aria-pressed",x===b));document.querySelectorAll("#lista .vid").forEach(v=>v.hidden=i>0&&v.dataset.tema!==b.textContent);});
</script>
` }));
// ---------- hoy ----------
const slugs = new Set(H.map(h => h.slug));
const E = fs.readFileSync(path.join(RAIZ, "_fuente/efemerides.txt"), "utf8").trim().split("\n").map(l => { const [k, tipo, t, d, s] = l.split("|"); return { k, tipo, t, d, ...(slugs.has(s) ? { s } : {}) }; });
const porDia = {}; for (const { k, ...x } of E) (porDia[k] ||= []).push(x);
escribe("data/hoy.json", JSON.stringify(porDia));
escribe("data/paginas.json", JSON.stringify(Object.fromEntries(H.map(h => [h.id, h.slug]))));
const ETI = { santo: "Santo", virgen: "Virgen", fiesta: "Fiesta", batalla: "Batalla", milagro: "Milagro", historia: "Historia" };
escribe("hoy/index.html", pagina({ ruta: "/hoy/", titulo: "Hoy en la España católica", desc: "Qué santo, qué milagro o qué batalla toca hoy. El calendario católico de España, día a día.", activo: "/hoy/",
  cuerpo: `<header class="cab"><p class="migas" id="fecha">El calendario, día a día</p><h1>Hoy en la España católica</h1></header>
<section id="hoy" class="hoy" aria-live="polite" data-hoy hidden></section>
<div class="ctas izq" id="mover" hidden><button class="cta sec" type="button" data-n="-1">← Día anterior</button><button class="cta sec" type="button" data-n="1">Día siguiente →</button></div>
<section class="anio"><h2>Todo el año</h2><p class="entrada">Abre un mes. Los santos siguen el santoral de la Iglesia; en España, algunos se celebran otro día.</p>
${M.map((m, i) => { const mm = String(i + 1).padStart(2, "0"); return `<details id="m${mm}"><summary>${m[0].toUpperCase() + m.slice(1)}</summary><dl>${Object.keys(porDia).filter(k => k.startsWith(mm)).sort().map(k => `<dt id="d${k}">${+k.slice(3)}</dt><dd>${porDia[k].map(x => `<p><b>${e(x.t)}</b> ${e(x.d)}${x.s ? ` <a href="/videos/${x.s}/">Ver la historia</a>` : ""}</p>`).join("")}</dd>`).join("")}</dl></details>`; }).join("\n")}
<p class="nota">Santoral contrastado con el de <a href="https://www.vaticannews.va/es/santos.html" rel="noopener">Vatican News</a> y Wikipedia. ¿Has visto un error? Escríbenos por Instagram y lo corregimos.</p></section>`,
  script: `<script src="/js/hoy.js"></script>\n` }));
escribe("js/hoy.js", `// «Hoy en la España católica»: rellena [data-hoy] con lo que toca en el día de Madrid. Generado por _fuente/generar.mjs
(()=>{const M=${JSON.stringify(M)},D=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"],ETI=${JSON.stringify(ETI)};
const hoyMadrid=()=>{const[y,m,d]=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()).split("-").map(Number);return Date.UTC(y,m-1,d);};
const pascua=y=>{const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return Date.UTC(y,(n/31|0)-1,n%31+1);};
const MOV={"-46":["Miércoles de Ceniza","Empieza la Cuaresma: cuarenta días de camino hacia la Pascua."],"-7":["Domingo de Ramos","Jesús entra en Jerusalén y empieza la Semana Santa."],"-3":["Jueves Santo","La Última Cena: Jesús instituye la Eucaristía."],"-2":["Viernes Santo","La Pasión y muerte del Señor."],"-1":["Sábado Santo","Silencio ante el sepulcro. Por la noche, la Vigilia Pascual."],"0":["Domingo de Resurrección","Cristo ha resucitado: la fiesta más grande del año."],"42":["La Ascensión del Señor","Jesús sube al cielo. En España se celebra en domingo."],"49":["Pentecostés","El Espíritu Santo desciende sobre los apóstoles. Es la fiesta del Rocío."],"63":["Corpus Christi","El Señor recorre las calles. En Toledo y Granada, la procesión es el jueves."],"68":["El Sagrado Corazón de Jesús","La fiesta del amor de Cristo."]};
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n;};
const datos=fetch("/data/hoy.json").then(r=>r.ok?r.json():Promise.reject());
function lista(D0,t){const f=new Date(t),k=f.toISOString().slice(5,10),y=f.getUTCFullYear(),n=Math.round((t-pascua(y))/864e5),m=MOV[n],an=Math.round((Date.UTC(y,2,25)-pascua(y))/864e5),mueve=an>=-7&&an<=7; // en Semana Santa u Octava, la Anunciación pasa al lunes siguiente
return[...(m?[{tipo:"fiesta",t:m[0],d:m[1]}]:[]),...(mueve&&n===8?D0["03-25"]:[]),...(mueve&&k==="03-25"?[]:D0[k]||[])];}
async function pinta(caja,t,max){const D0=await datos,L=lista(D0,t);if(!L.length)return;caja.replaceChildren(...L.slice(0,max).map(x=>{const a=el("article","ef "+x.tipo),h=el("h3","",x.t);a.append(el("span","tipo",ETI[x.tipo]),h,el("p","",x.d));if(x.s){const l=el("a","leer","Ver la historia");l.href="/videos/"+x.s+"/";a.append(l);}return a;}));caja.hidden=false;}
const txt=t=>{const f=new Date(t);return D[f.getUTCDay()]+", "+f.getUTCDate()+" de "+M[f.getUTCMonth()];};
const caja=document.querySelector("[data-hoy]"),mover=document.getElementById("mover"),fecha=document.getElementById("fecha");if(!caja)return;
let t=hoyMadrid();const va=()=>pinta(caja,t,mover?9:3).then(()=>{if(fecha)fecha.textContent=txt(t);const s=document.getElementById("hoySeccion");if(s)s.hidden=false;});
va().then(()=>{if(mover)mover.hidden=false;}).catch(()=>{});
if(mover)mover.onclick=ev=>{const n=+ev.target.dataset?.n;if(n){t+=n*864e5;va();}};
const abre=()=>{const o=location.hash&&document.getElementById(location.hash.slice(1));if(o){const d=o.closest("details");if(d)d.open=true;o.scrollIntoView({block:"center"});}};abre();addEventListener("hashchange",abre);
})();
`);
// ---------- Google ----------
const urls = [["/"], ["/videos/"], ["/hoy/"], ["/novena.html"], ["/calendario-2027/"], ["/tienda/"], ...H.map(h => [`/videos/${h.slug}/`])];
escribe("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u]) => `<url><loc>${URL_}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
escribe("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${URL_}/sitemap.xml\n`);
console.log(H.length, "páginas de vídeo,", E.length, "efemérides");
