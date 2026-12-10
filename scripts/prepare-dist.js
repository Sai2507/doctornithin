const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const siteDataPath = path.join(rootDir, "site-data.js");
const R = require(path.join(rootDir, "site-renderers.js"));

const windowObj = {};
new Function("window", fs.readFileSync(siteDataPath, "utf8"))(windowObj);
const DB = windowObj.SITE_DB;

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

const rootFilesToCopy = [
  "index.html",
  "index2.html",
  "indexold.html",
  "styles-new.css",
  "styles.css",
  "styles2.css",
  "site-data.js",
  "site-renderers.js",
  "robots.txt",
  "llms.txt",
  "llms-full.txt",
  "sitemap.xml",
  "sitemap-pages.xml",
  "sitemap-conditions.xml",
  "sitemap-rehab.xml",
  "sitemap-blogs.xml"
];

for (const file of rootFilesToCopy) {
  const src = path.join(rootDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(distDir, file));
  }
}

const dirsToCopy = [
  "assets",
  "about-us",
  "conditions",
  "rehab",
  "blogs",
  "gallery",
  "videos",
  "contact-us",
  ...DB.conditions.map((c) => c.id)
];

for (const dir of dirsToCopy) {
  const src = path.join(rootDir, dir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, path.join(distDir, dir), { recursive: true });
  }
}

console.log(`Prepared dist/ cleanly with ${dirsToCopy.length} directories and ${rootFilesToCopy.length} root files.`);
