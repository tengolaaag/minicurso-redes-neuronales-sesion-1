// Incrusta KaTeX (JS, CSS y fuentes woff2) en el HTML renderizado por Quarto,
// para que cada .html funcione sin red y sin carpeta katex/ al lado.
const fs = require("fs");
const SLIDES = require("path").join(__dirname, "..") + "/";
const DIST = SLIDES + "katex/dist/";
const archivos = process.argv.slice(2);
let css = fs.readFileSync(DIST + "katex.min.css", "utf8");
css = css.replace(/url\(fonts\/([^)]+?)\.woff2\)/g, (m, nombre) => {
  const b64 = fs.readFileSync(DIST + "fonts/" + nombre + ".woff2").toString("base64");
  return "url(data:font/woff2;base64," + b64 + ")";
});
const kjs = fs.readFileSync(DIST + "katex.min.js", "utf8");
if (kjs.includes("</script") || css.includes("</style")) throw new Error("contenido no seguro");
for (const a of archivos) {
  const ruta = SLIDES + a;
  let h = fs.readFileSync(ruta, "utf8");
  if (h.includes("katex/dist/")===false) { console.log(a, "sin referencias a katex/dist (¿ya procesado?)"); continue; }
  // 1) quitar la carga del CSS desde archivo
  const reCss = /var link = document\.createElement\("link"\);\s*link\.rel = "stylesheet";\s*link\.href = "katex\/dist\/katex\.min\.css";\s*head\.appendChild\(link\);/;
  if (!reCss.test(h)) throw new Error(a + ": no encuentro carga de css");
  h = h.replace(reCss, "");
  // 2) quitar la carga del JS desde archivo y renderizar directamente
  const reSrc = /script\.src = "katex\/dist\/katex\.min\.js";/;
  const reOnload = /script\.onload = renderMathElements;/;
  if (!reSrc.test(h) || !reOnload.test(h)) throw new Error(a + ": no encuentro carga de js");
  h = h.replace(reSrc, "").replace(reOnload, "renderMathElements();");
  // 3) insertar CSS y JS en línea justo antes del script del cargador
  const ancla = h.search(/<script>\s*document\.addEventListener\("DOMContentLoaded", function \(\) \{\s*var head = document\.getElementsByTagName\("head"\)\[0\];/);
  if (ancla < 0) throw new Error(a + ": no encuentro el ancla del cargador");
  h = h.slice(0, ancla) + "<style>" + css + "</style>\n  <script>" + kjs + "</script>\n  " + h.slice(ancla);
  if (/katex\/dist\//.test(h)) throw new Error(a + ": quedan referencias a katex/dist");
  fs.writeFileSync(ruta, h);
  console.log(a, "incrustado; tamano MB", (Buffer.byteLength(h) / 1e6).toFixed(2));
}
