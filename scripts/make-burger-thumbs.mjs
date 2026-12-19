// Genera las versiones chicas (600 px de ancho) de las fotos de burgers que el
// menú usa en las miniaturas. El navegador elige la chica con srcSet cuando la
// foto se ve chica en pantalla (src/utils/assetPath.js -> burgerThumbSrcSet).
// Si agregás una foto nueva en public/burgers/, corré:
//   node scripts/make-burger-thumbs.mjs
// y sumá su nombre a BURGER_THUMBS en src/utils/assetPath.js.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = path.resolve("public/burgers");
for (const file of fs.readdirSync(dir)) {
  if (!file.endsWith(".webp") || file.endsWith("-600.webp")) continue;
  const out = path.join(dir, file.replace(/\.webp$/, "-600.webp"));
  await sharp(path.join(dir, file)).resize({ width: 600 }).webp({ quality: 82 }).toFile(out);
  console.log(out, fs.statSync(out).size);
}
