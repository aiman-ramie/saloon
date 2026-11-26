import { readdir, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagesRoot = path.join(root, "src", "pages");
const stylesRoot = path.join(root, "src", "styles", "pages");

async function walk(directory) {
  let created = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      created += await walk(fullPath);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".jsx") || entry.name === "LoginPage.jsx") continue;

    const categoryDirectory = path.basename(path.dirname(fullPath));
    const slug = path.basename(entry.name, ".jsx");
    const targetDirectory = path.join(stylesRoot, categoryDirectory);
    const targetCss = path.join(targetDirectory, `${slug}.css`);
    await mkdir(targetDirectory, { recursive: true });

    const titleMatch = (await readFile(fullPath, "utf8")).match(/export const title = ["']([^"']+)["'];/);
    const title = titleMatch?.[1] || slug;
    const css = `/* Styles for ${title}. Shared shell styles live in src/styles/global.css. */\n`;
    await writeFile(targetCss, css, "utf8");

    let source = await readFile(fullPath, "utf8");
    const cssImport = `import "../../styles/pages/${categoryDirectory}/${slug}.css";`;
    if (!source.includes(cssImport)) source = `${cssImport}\n${source}`;
    await writeFile(fullPath, source, "utf8");
    created += 1;
  }
  return created;
}

const created = await walk(pagesRoot);
console.log(`Created ${created} screen-specific CSS modules.`);
