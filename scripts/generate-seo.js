const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const siteDataPath = path.join(rootDir, "site-data.js");
const templatePath = path.join(rootDir, "index.html");
const R = require(path.join(rootDir, "site-renderers.js"));

// Load DB from site-data.js
const windowObj = {};
new Function("window", fs.readFileSync(siteDataPath, "utf8"))(windowObj);
const DB = windowObj.SITE_DB;
if (!DB) throw new Error("Failed to load SITE_DB from site-data.js");

const siteUrl = R.getSiteUrl(DB);
const todayISO = "2026-12-10";
const templateHtml = fs.readFileSync(templatePath, "utf8");

function xmlEsc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildSeoHeadHtml(meta) {
  const esc = R.esc;
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": meta.schemaGraph
  }).replace(/<\/script>/gi, "<\\/script>");

  return `<!-- SEO_HEAD_START -->
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}" />
    <meta name="keywords" content="${esc(meta.keywords)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta name="author" content="Dr. Nithin Kumar Bejjanki" />
    <meta name="geo.region" content="IN-TG" />
    <meta name="geo.placename" content="Kondapur, Hyderabad, Telangana" />
    <meta name="geo.position" content="17.4682059;78.3626786" />
    <meta name="ICBM" content="17.4682059, 78.3626786" />
    <link rel="canonical" href="${esc(meta.canonicalUrl)}" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:type" content="${esc(meta.ogType || "website")}" />
    <meta property="og:site_name" content="Dr. Nithin Kumar Bejjanki" />
    <meta property="og:title" content="${esc(meta.title)}" />
    <meta property="og:description" content="${esc(meta.description)}" />
    <meta property="og:url" content="${esc(meta.canonicalUrl)}" />
    <meta property="og:image" content="${esc(meta.image)}" />
    <meta property="og:image:alt" content="${esc(meta.title)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(meta.title)}" />
    <meta name="twitter:description" content="${esc(meta.description)}" />
    <meta name="twitter:image" content="${esc(meta.image)}" />
    <script type="application/ld+json" id="seoSchemaGraph">${jsonLd}</script>
    <!-- SEO_HEAD_END -->`;
}

function replaceMarkerBlock(html, startMarker, endMarker, replacement) {
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Markers not found: ${startMarker} .. ${endMarker}`);
  }
  return html.slice(0, startIdx) + replacement + html.slice(endIdx + endMarker.length);
}

const megaMenuHtml = `<!-- MEGA_MENU_START -->${R.renderMegaMenuColsHtml(DB)}<!-- MEGA_MENU_END -->`;
const rehabMenuHtml = `<!-- REHAB_MENU_START -->${R.renderRehabDropdownHtml(DB)}<!-- REHAB_MENU_END -->`;

function getPrefixForDir(outRelDir) {
  if (!outRelDir) return "";
  const depth = outRelDir.split(/[\\/]+/).filter(Boolean).length;
  return "../".repeat(depth);
}

function applyPrefixToShell(doc, prefix) {
  let out = doc;
  out = out.replace(
    /\b(href|src)="\/?(sitemap\.xml|llms\.txt|styles-new\.css|site-data\.js|site-renderers\.js)"/g,
    `$1="${prefix}$2"`
  );
  out = out.replace(/\b(href|src)="\/?assets\//g, `$1="${prefix}assets/`);
  out = out.replace(/window\.__BASE_PREFIX__\s*=\s*"[^"]*";/, `window.__BASE_PREFIX__ = "${prefix}";`);
  return out;
}

function renderPageDocument(view, param, bodyHtml, prefix) {
  const meta = R.getPageSeoMeta(view, param, DB);
  let doc = templateHtml;
  doc = replaceMarkerBlock(doc, "<!-- SEO_HEAD_START -->", "<!-- SEO_HEAD_END -->", buildSeoHeadHtml(meta));
  doc = replaceMarkerBlock(doc, "<!-- MEGA_MENU_START -->", "<!-- MEGA_MENU_END -->", megaMenuHtml);
  doc = replaceMarkerBlock(doc, "<!-- REHAB_MENU_START -->", "<!-- REHAB_MENU_END -->", rehabMenuHtml);
  doc = applyPrefixToShell(doc, prefix);
  doc = doc.replace(/<main id="appView"[^>]*>/, `<main id="appView" data-route="${R.esc(meta.routePath)}">`);
  doc = replaceMarkerBlock(
    doc,
    "<!-- APP_VIEW_START -->",
    "<!-- APP_VIEW_END -->",
    `<!-- APP_VIEW_START -->${bodyHtml}<!-- APP_VIEW_END -->`
  );
  return { doc, meta };
}

function writeRoutePage(outRelDir, view, param, renderFn) {
  const prefix = getPrefixForDir(outRelDir);
  const bodyHtml = renderFn(prefix);
  const { doc, meta } = renderPageDocument(view, param, bodyHtml, prefix);
  const targetPath = outRelDir
    ? path.join(rootDir, outRelDir, "index.html")
    : path.join(rootDir, "index.html");
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, doc, "utf8");
  return meta;
}

// 1. Generate Home + Core Pages + 26 Condition Pages + Rehab Pages + 12 Blog Pages
writeRoutePage("", "home", null, (bp) => R.renderHomeView(DB, { currentReviewOffset: 0, expandedReviews: {}, basePrefix: bp }));
writeRoutePage("about-us", "about", null, (bp) => R.renderAboutView(DB, { basePrefix: bp }));
writeRoutePage("conditions", "conditions", null, (bp) => R.renderConditionsView(DB, { filter: "All", query: "", basePrefix: bp }));
writeRoutePage("rehab", "rehab", null, (bp) => R.renderRehabView(DB, { filter: "All", basePrefix: bp }));
writeRoutePage("blogs", "blogs", null, (bp) => R.renderBlogsView(DB, { basePrefix: bp }));
writeRoutePage("gallery", "gallery", null, (bp) => R.renderGalleryView(DB, "All", { basePrefix: bp }));
writeRoutePage("videos", "videos", null, (bp) => R.renderVideosView(DB, { basePrefix: bp }));
writeRoutePage("contact-us", "contact", null, (bp) => R.renderContactView(DB, { basePrefix: bp }));

for (const cond of DB.conditions) {
  const legacyDir = path.join(rootDir, cond.id);
  if (fs.existsSync(legacyDir)) {
    fs.rmSync(legacyDir, { recursive: true, force: true });
  }
  writeRoutePage(path.join("conditions", cond.id), "condition", cond.id, (bp) =>
    R.renderConditionDetailView(DB, cond.id, "symptomsTab", { basePrefix: bp })
  );
}

const rehabList = DB.rehab || [];
for (let i = 0; i < rehabList.length; i++) {
  const r = rehabList[i];
  const slug = R.getRehabSlug(r, i);
  writeRoutePage(path.join("rehab", slug), "rehabDetail", i, (bp) => R.renderSingleRehabView(DB, i, { basePrefix: bp }));
}

for (let i = 0; i < DB.blogs.length; i++) {
  const b = DB.blogs[i];
  const slug = R.getBlogSlug(b, i);
  writeRoutePage(path.join("blogs", slug), "blog", i, (bp) => R.renderSingleBlogView(DB, i, { basePrefix: bp }));
}

// 2. Generate robots.txt (Search Engines + Answer/AI Crawlers)
const robotsTxt = `# robots.txt for ${siteUrl}/
User-agent: *
Allow: /
Disallow: /scratch/
Disallow: /essentials/
Disallow: /scripts/
Disallow: /node_modules/
Disallow: /index2.html
Disallow: /indexold.html

# Answer Engine Optimization (AEO) & AI Search Crawlers
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: Meta-ExternalAgent
Allow: /

User-agent: CCBot
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
Sitemap: ${siteUrl}/sitemap-pages.xml
Sitemap: ${siteUrl}/sitemap-conditions.xml
Sitemap: ${siteUrl}/sitemap-rehab.xml
Sitemap: ${siteUrl}/sitemap-blogs.xml
`;
fs.writeFileSync(path.join(rootDir, "robots.txt"), robotsTxt, "utf8");

// 3. Generate llms.txt & llms-full.txt (AEO standard)
const areas = (DB.seo && DB.seo.serviceAreas) || [];
const homeFaqs = (DB.seo && DB.seo.homeFaqs) || [];

const llmsTxt = `# Dr. Nithin Kumar Bejjanki — Orthopaedic, Arthroscopy & Sports Injury Surgeon (Hyderabad)

> Consultant Orthopaedic, Arthroscopy & Sports Injury Surgeon with 24+ years of surgical experience, practicing at KIMS Hospital, Kondapur, Hyderabad, Telangana 500084. Qualifications: MRCS (UK), FRCS (Tr & Ortho), MCh Ortho, DSEM (International Olympic Committee), Calvert Shoulder Fellowship (London), and Specialist Knee Fellowship (UK).

## Clinic & Appointment Details
- **Hospital**: KIMS Hospital, Kondapur, Hyderabad, Telangana 500084, India${
  DB.doctor && DB.doctor.registrationNumber
    ? `\n- **Medical Reg. No.**: ${DB.doctor.registrationNumber}`
    : ""
}
- **OPD Hours**: Monday to Saturday, 10:00 AM – 7:00 PM
- **Phone / WhatsApp**: +91-7207171115
- **Email**: nithindoc@gmail.com
- **Website**: ${siteUrl}/
- **Google Maps**: ${DB.doctor.googleMapsUrl}
- **Hyderabad Areas Served**: ${areas.join(", ")}

## Core Pages
- [Home](${siteUrl}/): Overview of Dr. Nithin Kumar Bejjanki, clinical services, and KIMS Hospital Kondapur appointments.
- [About Us](${siteUrl}/about-us/): UK fellowships, surgical qualifications, former national lawn tennis background, and teaching roles.
- [Conditions & Treatments](${siteUrl}/conditions/): Complete index of 26 knee, shoulder, ankle, elbow, sports injury, and robotic orthopaedic procedures.
- [Rehabilitation Protocols](${siteUrl}/rehab/): Step-by-step post-surgery physiotherapy & recovery timelines for ACL, PCL, meniscus, rotator cuff & Bankart repairs.
- [Orthopaedic Blogs & Patient Guides](${siteUrl}/blogs/): Evidence-based recovery guides tailored for Hyderabad patients and athletes.
- [Clinical Gallery](${siteUrl}/gallery/): Hospital facilities, surgical setups, conferences, and athlete consultations.
- [Educational Videos](${siteUrl}/videos/): Interviews and clinical procedure guides.
- [Contact & Appointments](${siteUrl}/contact-us/): Direct appointment scheduling and directions to KIMS Hospital, Kondapur.

## Specialized Conditions & Procedures (26)
${DB.conditions
  .map((c) => `- [${c.title}](${siteUrl}/conditions/${c.id}/): ${c.tagline}`)
  .join("\n")}

## Post-Surgery Rehabilitation Protocols (${rehabList.length})
${rehabList
  .map((r, i) => `- [${r.title}](${siteUrl}/rehab/${R.getRehabSlug(r, i)}/): ${r.metaDescription || r.excerpt}`)
  .join("\n")}

## Patient Guides & Hyderabad Local Articles (${DB.blogs.length})
${DB.blogs
  .map((b, i) => `- [${b.title}](${siteUrl}/blogs/${R.getBlogSlug(b, i)}/): ${b.metaDescription || b.excerpt}`)
  .join("\n")}

## Key Patient FAQs (AEO Summary)
${homeFaqs.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
fs.writeFileSync(path.join(rootDir, "llms.txt"), llmsTxt, "utf8");

const llmsFullTxt = `${llmsTxt}

---

## Detailed Clinical Condition Overviews
${DB.conditions
  .map((c) => {
    const faqs = R.parseConditionFaqs(c);
    const faqBlock = faqs.length
      ? "\n**FAQs:**\n" + faqs.map((f) => `- **${f.q}** ${f.a}`).join("\n")
      : "";
    return `### ${c.title}\nURL: ${siteUrl}/conditions/${c.id}/\nCategory: ${c.category}\n${c.overview}${faqBlock}`;
  })
  .join("\n\n")}

---

## Detailed Rehab Protocol Summaries & FAQs
${rehabList
  .map((r, i) => {
    const slug = R.getRehabSlug(r, i);
    const faqBlock =
      r.faqs && r.faqs.length
        ? "\n**FAQs:**\n" + r.faqs.map((f) => `- **${f.q}** ${f.a}`).join("\n")
        : "";
    return `### ${r.title}\nURL: ${siteUrl}/rehab/${slug}/\nDuration: ${r.duration}\nCategory: ${r.category}\n${r.overview || r.excerpt}${faqBlock}`;
  })
  .join("\n\n")}

---

## Detailed Blog Summaries & FAQs
${DB.blogs
  .map((b, i) => {
    const slug = R.getBlogSlug(b, i);
    const faqBlock =
      b.faqs && b.faqs.length
        ? "\n**FAQs:**\n" + b.faqs.map((f) => `- **${f.q}** ${f.a}`).join("\n")
        : "";
    return `### ${b.title}\nURL: ${siteUrl}/blogs/${slug}/\nPublished: ${b.date}\nCategory: ${b.category}\n${b.excerpt}${faqBlock}`;
  })
  .join("\n\n")}
`;
fs.writeFileSync(path.join(rootDir, "llms-full.txt"), llmsFullTxt, "utf8");

// 4. Generate XML Sitemaps (sitemap.xml index + sitemap-pages.xml + sitemap-conditions.xml + sitemap-blogs.xml)
function renderUrlSetXml(entries) {
  const urlsXml = entries
    .map((e) => {
      const imgsXml = (e.images || [])
        .map(
          (img) => `
    <image:image>
      <image:loc>${xmlEsc(img.loc)}</image:loc>${img.title ? `\n      <image:title>${xmlEsc(img.title)}</image:title>` : ""}
    </image:image>`
        )
        .join("");
      return `  <url>
    <loc>${xmlEsc(e.loc)}</loc>
    <lastmod>${xmlEsc(e.lastmod || todayISO)}</lastmod>
    <changefreq>${xmlEsc(e.changefreq || "weekly")}</changefreq>
    <priority>${xmlEsc(e.priority || "0.8")}</priority>${imgsXml}
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlsXml}
</urlset>
`;
}

const pagesSitemap = renderUrlSetXml([
  {
    loc: `${siteUrl}/`,
    lastmod: todayISO,
    changefreq: "weekly",
    priority: "1.0",
    images: [
      { loc: `${siteUrl}/assets/images/hero.webp`, title: "Dr. Nithin Kumar Bejjanki — Orthopaedic Surgeon Hyderabad" },
      { loc: `${siteUrl}/assets/images/webp/hospital2.webp`, title: "KIMS Hospital Kondapur Hyderabad" }
    ]
  },
  {
    loc: `${siteUrl}/about-us/`,
    lastmod: todayISO,
    changefreq: "monthly",
    priority: "0.9",
    images: [{ loc: `${siteUrl}/assets/images/img-3255-68b6bd668aa62.webp`, title: "Dr. Nithin Kumar Bejjanki FRCS" }]
  },
  {
    loc: `${siteUrl}/conditions/`,
    lastmod: todayISO,
    changefreq: "weekly",
    priority: "0.95"
  },
  {
    loc: `${siteUrl}/rehab/`,
    lastmod: todayISO,
    changefreq: "weekly",
    priority: "0.95"
  },
  {
    loc: `${siteUrl}/blogs/`,
    lastmod: todayISO,
    changefreq: "weekly",
    priority: "0.95"
  },
  {
    loc: `${siteUrl}/gallery/`,
    lastmod: todayISO,
    changefreq: "monthly",
    priority: "0.7"
  },
  {
    loc: `${siteUrl}/videos/`,
    lastmod: todayISO,
    changefreq: "monthly",
    priority: "0.7"
  },
  {
    loc: `${siteUrl}/contact-us/`,
    lastmod: todayISO,
    changefreq: "monthly",
    priority: "0.9"
  }
]);

const conditionsSitemap = renderUrlSetXml(
  DB.conditions.map((c) => ({
    loc: `${siteUrl}/conditions/${c.id}/`,
    lastmod: todayISO,
    changefreq: "monthly",
    priority: "0.85",
    images: [
      {
        loc: R.absoluteAssetUrl(c.localImage || c.image, siteUrl),
        title: `${c.title} — Dr. Nithin Kumar Bejjanki Hyderabad`
      }
    ]
  }))
);

const rehabSitemap = renderUrlSetXml(
  rehabList.map((r, i) => ({
    loc: `${siteUrl}/rehab/${R.getRehabSlug(r, i)}/`,
    lastmod: r.dateISO || todayISO,
    changefreq: "monthly",
    priority: "0.9",
    images: [
      {
        loc: R.absoluteAssetUrl(r.image, siteUrl),
        title: r.title
      }
    ]
  }))
);

const blogsSitemap = renderUrlSetXml(
  DB.blogs.map((b, i) => ({
    loc: `${siteUrl}/blogs/${R.getBlogSlug(b, i)}/`,
    lastmod: b.dateISO || todayISO,
    changefreq: "monthly",
    priority: "0.9",
    images: [
      {
        loc: R.absoluteAssetUrl(b.image, siteUrl),
        title: b.title
      }
    ]
  }))
);

const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${siteUrl}/sitemap-pages.xml</loc>
    <lastmod>${todayISO}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${siteUrl}/sitemap-conditions.xml</loc>
    <lastmod>${todayISO}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${siteUrl}/sitemap-rehab.xml</loc>
    <lastmod>${todayISO}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${siteUrl}/sitemap-blogs.xml</loc>
    <lastmod>${todayISO}</lastmod>
  </sitemap>
</sitemapindex>
`;

fs.writeFileSync(path.join(rootDir, "sitemap.xml"), sitemapIndex, "utf8");
fs.writeFileSync(path.join(rootDir, "sitemap-pages.xml"), pagesSitemap, "utf8");
fs.writeFileSync(path.join(rootDir, "sitemap-conditions.xml"), conditionsSitemap, "utf8");
fs.writeFileSync(path.join(rootDir, "sitemap-rehab.xml"), rehabSitemap, "utf8");
fs.writeFileSync(path.join(rootDir, "sitemap-blogs.xml"), blogsSitemap, "utf8");

console.log(
  `Generated SEO/AEO assets: 1 home + 7 core pages + ${DB.conditions.length} condition pages + ${rehabList.length} rehab pages + ${DB.blogs.length} blog pages + robots.txt + llms.txt + llms-full.txt + 5 XML sitemaps.`
);
