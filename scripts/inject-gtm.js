// Legacy build entry point: publish static files without injecting tracking scripts.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SRC_ROOT = path.join(__dirname, "..");
const OUT_DIR  = path.join(SRC_ROOT, "public");

const EXCLUDE_DIRS = new Set([".git", "node_modules", "public", "scripts", "api"]);

function ensureDir(p) { fs.mkdirSync(p, { recursive: true }); }

function verifyHtml(content, src) {
  if (/googletagmanager\.com\/(?:gtm\.js|gtag\/js|ns\.html)/i.test(content))
    throw new Error("Unconditional tracking snippet is not allowed: " + src);
  return content;
}

function copyTree(srcDir, outDir) {
  ensureDir(outDir);
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });

  for (const e of entries) {
    if (EXCLUDE_DIRS.has(e.name)) continue;
    const src = path.join(srcDir, e.name);
    const dst = path.join(outDir, e.name);

    if (e.isDirectory()) {
      copyTree(src, dst);
    } else if (e.isFile()) {
      const isHtml = e.name.toLowerCase().endsWith(".html");
      if (isHtml) {
        const content = fs.readFileSync(src, "utf8");
        const updated = verifyHtml(content, src);
        ensureDir(path.dirname(dst));
        fs.writeFileSync(dst, updated, "utf8");
        console.log(`Copied HTML without tracking injection: ${path.relative(SRC_ROOT, src)}`);
      } else {
        ensureDir(path.dirname(dst));
        fs.copyFileSync(src, dst);
      }
    }
  }
}

console.log("Building static site to /public ...");
copyTree(SRC_ROOT, OUT_DIR);
console.log("Done. Output:", OUT_DIR);
