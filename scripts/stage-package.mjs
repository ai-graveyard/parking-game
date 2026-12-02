import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../src/", import.meta.url));
const stage = resolve(process.argv[2]);
mkdirSync(stage); // Only optimize a fresh copy. Never reuse an existing output directory.
cpSync(source, stage, { recursive: true, dereference: true });

function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(file) : [file];
  });
}

const files = filesIn(stage);
const documents = files.filter(file => /\.(?:html|css|js|json|svg)$/.test(file))
  .map(file => ({ file, text: readFileSync(file, "utf8") }));
const encoder = spawnSync("cwebp", ["-version"]);
if (encoder.error && encoder.error.code === "ENOENT") {
  console.log("未安装 cwebp，本次使用原始 PNG。");
} else {
  if (encoder.error) throw encoder.error;
  if (encoder.status !== 0) throw new Error("cwebp -version 失败");
  const pngs = new Map(files.filter(file => extname(file) === ".png")
    .map(file => ["./" + relative(stage, file).split(sep).join("/"), file]));
  const converted = new Set();
  // Restrict changes to complete local URL paths. Preserve cache queries and fragments.
  const pngUrl = /(["'`(])(\.\/assets\/[\w./-]+)\.png(?=["'`)?#])/g;
  for (const doc of documents) {
    const updated = doc.text.replace(pngUrl, (match, opening, stem) => {
      const original = pngs.get(stem + ".png");
      if (!original) return match;
      if (!converted.has(original)) {
        const output = original.slice(0, -4) + ".webp";
        if (existsSync(output)) return match;
        execFileSync("cwebp", ["-quiet", "-q", "96", "-sharp_yuv", "-m", "6", "-alpha_q", "100", original, "-o", output]);
        converted.add(original);
      }
      return opening + stem + ".webp";
    });
    if (updated !== doc.text) writeFileSync(doc.file, updated);
    doc.text = updated;
  }
  for (const original of converted) {
    if (!documents.some(doc => doc.text.includes(basename(original)))) unlinkSync(original);
  }
  console.log(`已在打包目录转换 ${converted.size} 张 WebP 图片。`);
}
