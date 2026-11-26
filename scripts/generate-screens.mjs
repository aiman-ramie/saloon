import { readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ignoredDirectories = new Set(["node_modules", "public", "scripts", "src", "dist"]);

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function pageKind(title) {
  if (/(form|create|add |update |change |upload |receive |assign |book a|check-in|checkout)/i.test(title)) {
    return "form";
  }
  if (/(dashboard|overview|reports|closing|shortcuts)/i.test(title)) {
    return "overview";
  }
  if (/(detail|profile|history|actions)/i.test(title)) {
    return "detail";
  }
  return "list";
}

const categories = (await readdir(root, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && !ignoredDirectories.has(entry.name))
  .sort((a, b) => a.name.localeCompare(b.name));

let count = 0;
for (const categoryEntry of categories) {
  const category = categoryEntry.name;
  const categorySlug = slugify(category);
  const categoryPath = path.join(root, category);
  const images = (await readdir(categoryPath, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && /\.png$/i.test(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const image of images) {
    const title = path.basename(image.name, path.extname(image.name));
    const pageSlug = slugify(title);
    const route = category === "Authentication" ? "/login" : `/${categorySlug}/${pageSlug}`;
    const destinationDirectory = path.join(root, "src", "pages", categorySlug);
    await mkdir(destinationDirectory, { recursive: true });

    const source = category === "Authentication"
      ? [
          'import { LoginPage } from "../../components/LoginPage.jsx";',
          "",
          `export const route = ${JSON.stringify(route)};`,
          `export const category = ${JSON.stringify(category)};`,
          `export const title = ${JSON.stringify(title)};`,
          "export default LoginPage;",
          "",
        ].join("\n")
      : [
          'import { createScreen } from "../../components/ScreenPage.jsx";',
          "",
          `export const route = ${JSON.stringify(route)};`,
          `export const category = ${JSON.stringify(category)};`,
          `export const title = ${JSON.stringify(title)};`,
          `export default createScreen({ category, title, kind: ${JSON.stringify(pageKind(title))} });`,
          "",
        ].join("\n");

    await writeFile(path.join(destinationDirectory, `${pageSlug}.jsx`), source, "utf8");
    count += 1;
  }
}

console.log(`Generated ${count} routed screen components from the image folders.`);
