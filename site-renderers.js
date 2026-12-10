(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.SiteRenderers = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getBasePrefix(explicitPrefix) {
    if (typeof explicitPrefix === "string") return explicitPrefix;
    if (typeof window !== "undefined" && window.location) {
      if (window.location.protocol === "file:") {
        return typeof window.__BASE_PREFIX__ === "string" ? window.__BASE_PREFIX__ : "";
      }
      return "/";
    }
    return "/";
  }

  function assetUrl(p, explicitPrefix) {
    if (!p) return "";
    const s = String(p).trim();
    if (/^(https?:)?\/\//i.test(s) || s.startsWith("data:")) {
      return s;
    }
    const clean = s.replace(/^\/+/, "").replace(/^\.\//, "");
    return getBasePrefix(explicitPrefix) + clean;
  }

  function absoluteAssetUrl(p, siteUrl) {
    const s = String(p || "").trim();
    if (/^https?:\/\//i.test(s)) return s;
    const clean = s.replace(/^\/+/, "").replace(/^\.\//, "");
    return (siteUrl || "https://drnithin.com").replace(/\/+$/, "") + "/" + clean;
  }

  function getSiteUrl(DB) {
    return ((DB && DB.seo && DB.seo.siteUrl) || "https://drnithin.com").replace(/\/+$/, "");
  }

  function getBlogSlug(blog, idx) {
    if (blog && blog.id) return blog.id;
    return "post-" + (Number(idx) || 0);
  }

  function getRehabSlug(item, idx) {
    if (item && item.id) return item.id;
    return "protocol-" + (Number(idx) || 0);
  }

  function routeFor(view, param, DB) {
    switch (view) {
      case "about":
        return "/about-us/";
      case "conditions":
        return "/conditions/";
      case "condition": {
        const condId = param || (DB && DB.conditions && DB.conditions[0] && DB.conditions[0].id) || "acl-repair-reconstruction";
        return "/conditions/" + condId + "/";
      }
      case "rehab":
        return "/rehab/";
      case "rehabDetail": {
        const list = (DB && DB.rehab) || [];
        let item = null;
        if (typeof param === "string" && isNaN(Number(param))) {
          item = list.find((x) => x.id === param) || list[0];
        } else {
          item = list[Number(param) || 0] || list[0];
        }
        return "/rehab/" + getRehabSlug(item, 0) + "/";
      }
      case "blogs":
        return "/blogs/";
      case "blog": {
        const blogs = (DB && DB.blogs) || [];
        let b = null;
        if (typeof param === "string" && isNaN(Number(param))) {
          b = blogs.find((x) => x.id === param) || blogs[0];
        } else {
          b = blogs[Number(param) || 0] || blogs[0];
        }
        return "/blogs/" + getBlogSlug(b, 0) + "/";
      }
      case "gallery":
        return "/gallery/";
      case "videos":
        return "/videos/";
      case "contact":
        return "/contact-us/";
      case "home":
      default:
        return "/";
    }
  }

  function parseConditionFaqs(cond) {
    const items = (cond && cond.tabData && cond.tabData.faqsTab && cond.tabData.faqsTab.items) || [];
    const faqs = [];
    items.forEach((raw) => {
      const s = String(raw || "").trim();
      if (!s) return;
      const qaMatch = s.match(/^(?:Q\d+:\s*)?(.+?\?)\s*(?:A:\s*)?(.+)$/i);
      if (qaMatch) {
        const q = qaMatch[1].trim();
        const a = qaMatch[2].replace(/^A:\s*/i, "").trim();
        if (q && a) faqs.push({ q, a });
      }
    });
    return faqs;
  }

  function getPhysicianSchema(DB) {
    const siteUrl = getSiteUrl(DB);
    const doc = DB.doctor || {};
    const areas = (DB.seo && DB.seo.serviceAreas) || ["Hyderabad", "Kondapur", "Gachibowli", "Jubilee Hills", "Film Nagar", "Banjara Hills"];
    return {
      "@type": "Physician",
      "@id": siteUrl + "/#physician",
      name: doc.name || "Dr. Nithin Kumar Bejjanki",
      ...(doc.registrationNumber
        ? {
            identifier: {
              "@type": "PropertyValue",
              propertyID: doc.registrationCouncil || "Medical Registration Number",
              value: doc.registrationNumber
            }
          }
        : {}),
      url: siteUrl + "/",
      image: absoluteAssetUrl(doc.heroPortrait || "assets/images/hero.webp", siteUrl),
      telephone: doc.phone || "+91-7207171115",
      email: doc.email || "nithindoc@gmail.com",
      jobTitle: doc.role || "Consultant Orthopaedic, Arthroscopy & Sports Injury Surgeon",
      description: doc.summary,
      medicalSpecialty: ["Orthopedic", "SportsMedicine"],
      hasCredential: (doc.qualifications || []).map((q) => ({
        "@type": "EducationalOccupationalCredential",
        credentialCategory: q.degree,
        recognizedBy: { "@type": "Organization", name: q.institution }
      })),
      knowsAbout: [
        "Knee Arthroscopy",
        "ACL Reconstruction",
        "Revision ACL Surgery",
        "Meniscus Repair",
        "Shoulder Arthroscopy",
        "Rotator Cuff Repair",
        "Arthroscopic Bankart Repair",
        "Frozen Shoulder Treatment",
        "Cartilage Regeneration Surgery",
        "Robotic Orthopedic Surgeries",
        "Sports Injury Treatment",
        "Orthobiologics and PRP Therapy"
      ],
      worksFor: { "@id": siteUrl + "/#clinic" },
      address: {
        "@type": "PostalAddress",
        streetAddress: "KIMS Hospital, Kondapur",
        addressLocality: "Hyderabad",
        addressRegion: "Telangana",
        postalCode: "500084",
        addressCountry: "IN"
      },
      areaServed: areas.map((name) => ({ "@type": "Place", name: name + ", Hyderabad" })),
      sameAs: [
        "https://www.instagram.com/nithin.orthosports/",
        "https://youtu.be/nlsmUP5ozsY",
        doc.googleMapsUrl || "https://www.google.com/maps/search/?api=1&query=KIMS+Hospital+Kondapur+Hyderabad+500084"
      ]
    };
  }

  function getClinicSchema(DB) {
    const siteUrl = getSiteUrl(DB);
    const doc = DB.doctor || {};
    const areas = (DB.seo && DB.seo.serviceAreas) || ["Kondapur", "Gachibowli", "Jubilee Hills", "Film Nagar", "Banjara Hills", "HITEC City"];
    return {
      "@type": "MedicalClinic",
      "@id": siteUrl + "/#clinic",
      name: "Dr. Nithin Kumar Bejjanki — Orthopaedic & Sports Injury Clinic at KIMS Hospital, Kondapur",
      url: siteUrl + "/",
      image: absoluteAssetUrl("assets/images/webp/hospital2.webp", siteUrl),
      telephone: doc.phone || "+91-7207171115",
      email: doc.email || "nithindoc@gmail.com",
      medicalSpecialty: ["Orthopedic", "SportsMedicine"],
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        streetAddress: "KIMS Hospital, Kondapur",
        addressLocality: "Kondapur, Hyderabad",
        addressRegion: "Telangana",
        postalCode: "500084",
        addressCountry: "IN"
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 17.4682059,
        longitude: 78.3626786
      },
      hasMap: doc.googleMapsUrl || "https://www.google.com/maps/search/?api=1&query=KIMS+Hospital+Kondapur+Hyderabad+500084",
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          opens: "10:00",
          closes: "19:00"
        }
      ],
      areaServed: areas.map((name) => ({ "@type": "City", name: name + ", Hyderabad, Telangana" })),
      availableService: [
        { "@type": "MedicalProcedure", name: "ACL Repair & Reconstruction" },
        { "@type": "MedicalProcedure", name: "Knee Arthroscopy & Meniscus Preservation" },
        { "@type": "MedicalProcedure", name: "Shoulder Arthroscopy & Rotator Cuff Repair" },
        { "@type": "MedicalProcedure", name: "Arthroscopic Bankart Repair" },
        { "@type": "MedicalProcedure", name: "Robotic Orthopedic Surgeries" },
        { "@type": "MedicalProcedure", name: "Cartilage Regeneration & Orthobiologics" }
      ]
    };
  }

  function makeBreadcrumbSchema(items, siteUrl) {
    return {
      "@type": "BreadcrumbList",
      itemListElement: items.map((it, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: it.name,
        item: siteUrl + it.path
      }))
    };
  }

  function makeFaqSchema(faqs) {
    if (!Array.isArray(faqs) || !faqs.length) return null;
    return {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a
        }
      }))
    };
  }

  function getPageSeoMeta(view, param, DB) {
    const siteUrl = getSiteUrl(DB);
    const defaultImg = absoluteAssetUrl("assets/images/hero.webp", siteUrl);
    const physician = getPhysicianSchema(DB);
    const clinic = getClinicSchema(DB);
    const website = {
      "@type": "WebSite",
      "@id": siteUrl + "/#website",
      url: siteUrl + "/",
      name: "Dr. Nithin Kumar Bejjanki — Orthopaedic & Sports Injury Surgeon Hyderabad",
      inLanguage: "en-IN",
      publisher: { "@id": siteUrl + "/#physician" }
    };

    if (view === "about") {
      const routePath = "/about-us/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "About Us", path: routePath }
      ];
      return {
        title: "About Dr. Nithin Kumar Bejjanki | UK-Trained Orthopaedic & Sports Surgeon Hyderabad",
        description:
          "Meet Dr. Nithin Kumar Bejjanki (MRCS UK, FRCS Tr & Ortho, MCh Ortho, DSEM IOC) — 24+ years experience in shoulder & knee arthroscopy, sports injuries & robotic surgeries at KIMS Hospital, Kondapur, Hyderabad.",
        keywords:
          "Dr Nithin Kumar Bejjanki about, FRCS orthopaedic surgeon Hyderabad, Calvert Shoulder Fellowship UK, KIMS Hospital Kondapur orthopaedic doctor",
        canonicalUrl: siteUrl + routePath,
        ogType: "profile",
        image: absoluteAssetUrl("assets/images/img-3255-68b6bd668aa62.webp", siteUrl),
        routePath,
        breadcrumbs,
        schemaGraph: [
          website,
          physician,
          clinic,
          {
            "@type": "ProfilePage",
            "@id": siteUrl + routePath,
            url: siteUrl + routePath,
            name: "About Dr. Nithin Kumar Bejjanki",
            mainEntity: { "@id": siteUrl + "/#physician" }
          },
          makeBreadcrumbSchema(breadcrumbs, siteUrl)
        ]
      };
    }

    if (view === "conditions") {
      const routePath = "/conditions/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Conditions & Treatments", path: routePath }
      ];
      return {
        title: "26 Orthopaedic Conditions & Arthroscopy Treatments | KIMS Kondapur, Hyderabad",
        description:
          "Explore 26 specialized knee, shoulder, ankle, elbow, sports injury, cartilage regeneration, and robotic orthopaedic treatments by Dr. Nithin Kumar Bejjanki serving Kondapur, Gachibowli, Jubilee Hills & Hyderabad.",
        keywords:
          "orthopaedic conditions Hyderabad, knee arthroscopy Kondapur, shoulder arthroscopy Gachibowli, ACL surgery Jubilee Hills, robotic knee surgery Hyderabad",
        canonicalUrl: siteUrl + routePath,
        ogType: "website",
        image: absoluteAssetUrl("assets/images/banner-runner.webp", siteUrl),
        routePath,
        breadcrumbs,
        schemaGraph: [
          website,
          physician,
          clinic,
          {
            "@type": "CollectionPage",
            "@id": siteUrl + routePath,
            url: siteUrl + routePath,
            name: "Orthopaedic Conditions & Treatments — Dr. Nithin Kumar Bejjanki",
            mainEntity: {
              "@type": "ItemList",
              itemListElement: (DB.conditions || []).map((c, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: c.title,
                url: siteUrl + "/conditions/" + c.id + "/"
              }))
            }
          },
          makeBreadcrumbSchema(breadcrumbs, siteUrl)
        ]
      };
    }

    if (view === "condition") {
      const cond = (DB.conditions || []).find((c) => c.id === param) || DB.conditions[0];
      const routePath = "/conditions/" + cond.id + "/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Conditions", path: "/conditions/" },
        { name: cond.title, path: routePath }
      ];
      const faqs = parseConditionFaqs(cond);
      const faqSchema = makeFaqSchema(faqs);
      const imgAbs = absoluteAssetUrl(cond.localImage || cond.image, siteUrl);
      const graph = [
        website,
        physician,
        clinic,
        {
          "@type": "MedicalWebPage",
          "@id": siteUrl + routePath,
          url: siteUrl + routePath,
          name: cond.title + " in Hyderabad | Dr. Nithin Kumar Bejjanki",
          description: cond.tagline + " Consult at KIMS Hospital, Kondapur serving Gachibowli, Jubilee Hills, Film Nagar & Banjara Hills.",
          primaryImageOfPage: imgAbs,
          author: { "@id": siteUrl + "/#physician" },
          about: {
            "@type": "MedicalProcedure",
            name: cond.title,
            description: cond.overview,
            howPerformed: ((cond.tabData && cond.tabData.procedureTab && cond.tabData.procedureTab.items) || []).join("; ")
          }
        },
        makeBreadcrumbSchema(breadcrumbs, siteUrl)
      ];
      if (faqSchema) graph.push(faqSchema);
      return {
        title: `${cond.title} in Kondapur, Gachibowli & Hyderabad | Dr. Nithin Kumar Bejjanki`,
        description: `${cond.tagline} Specialized consultation at KIMS Hospital, Kondapur, Hyderabad serving Gachibowli, Jubilee Hills, Film Nagar, HITEC City & Banjara Hills.`,
        keywords: `${cond.title} Hyderabad, ${cond.title} Kondapur, ${cond.title} Gachibowli, ${cond.category} Hyderabad, Dr Nithin Kumar Bejjanki`,
        canonicalUrl: siteUrl + routePath,
        ogType: "article",
        image: imgAbs,
        routePath,
        breadcrumbs,
        schemaGraph: graph
      };
    }

    if (view === "rehab") {
      const routePath = "/rehab/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Rehabilitation Protocols", path: routePath }
      ];
      return {
        title: "Post-Surgery Rehabilitation Protocols | Knee & Shoulder Rehab — Dr. Nithin Bejjanki",
        description:
          "Phase-by-phase post-operative physiotherapy and rehabilitation protocols for ACL reconstruction, PCL reconstruction, meniscal repair, rotator cuff repair, and Bankart repair at KIMS Hospital, Kondapur, Hyderabad.",
        keywords:
          "ACL rehab protocol Hyderabad, PCL rehab protocol Kondapur, meniscus repair physiotherapy, rotator cuff repair physio protocol, Bankart repair rehab, Dr Nithin Kumar Bejjanki",
        canonicalUrl: siteUrl + routePath,
        ogType: "website",
        image: absoluteAssetUrl("assets/images/banner-runner.webp", siteUrl),
        routePath,
        breadcrumbs,
        schemaGraph: [
          website,
          physician,
          clinic,
          {
            "@type": "CollectionPage",
            "@id": siteUrl + routePath,
            url: siteUrl + routePath,
            name: "Orthopaedic Rehabilitation Protocols — Dr. Nithin Kumar Bejjanki",
            mainEntity: {
              "@type": "ItemList",
              itemListElement: (DB.rehab || []).map((r, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: r.title,
                url: siteUrl + "/rehab/" + getRehabSlug(r, i) + "/"
              }))
            }
          },
          makeBreadcrumbSchema(breadcrumbs, siteUrl)
        ]
      };
    }

    if (view === "rehabDetail") {
      const list = DB.rehab || [];
      let idx = 0;
      if (typeof param === "string" && isNaN(Number(param))) {
        idx = Math.max(0, list.findIndex((x) => x.id === param));
      } else {
        idx = Math.max(0, Math.min(list.length - 1, Number(param) || 0));
      }
      const r = list[idx] || list[0];
      const slug = getRehabSlug(r, idx);
      const routePath = "/rehab/" + slug + "/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Rehab", path: "/rehab/" },
        { name: r.title, path: routePath }
      ];
      const imgAbs = absoluteAssetUrl(r.image, siteUrl);
      const faqSchema = makeFaqSchema(r.faqs);
      const graph = [
        website,
        physician,
        clinic,
        {
          "@type": "MedicalWebPage",
          "@id": siteUrl + routePath + "#protocol",
          mainEntityOfPage: { "@type": "WebPage", "@id": siteUrl + routePath },
          name: r.title,
          description: r.metaDescription || r.excerpt,
          primaryImageOfPage: imgAbs,
          datePublished: r.dateISO || "2026-12-10",
          dateModified: r.dateISO || "2026-12-10",
          author: { "@id": siteUrl + "/#physician" },
          publisher: { "@id": siteUrl + "/#clinic" },
          about: {
            "@type": "MedicalTherapy",
            name: r.title,
            description: r.overview || r.excerpt
          }
        },
        makeBreadcrumbSchema(breadcrumbs, siteUrl)
      ];
      if (faqSchema) graph.push(faqSchema);
      return {
        title: r.metaTitle || `${r.title} | Dr. Nithin Kumar Bejjanki, Hyderabad`,
        description: r.metaDescription || r.excerpt,
        keywords: r.keywords || `${r.title}, orthopaedic physiotherapy Hyderabad, KIMS Kondapur`,
        canonicalUrl: siteUrl + routePath,
        ogType: "article",
        image: imgAbs,
        routePath,
        breadcrumbs,
        schemaGraph: graph
      };
    }

    if (view === "blogs") {
      const routePath = "/blogs/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Orthopaedic Blogs & Patient Guides", path: routePath }
      ];
      return {
        title: "Orthopaedic & Sports Injury Blogs | Hyderabad Patient Guides — Dr. Nithin Bejjanki",
        description:
          "Evidence-based patient guides on ACL reconstruction, rotator cuff repair, robotic knee surgery, meniscus preservation, frozen shoulder & cartilage care across Hyderabad, Gachibowli, Jubilee Hills, Film Nagar, Banjara Hills & Kondapur.",
        keywords:
          "orthopaedic blog Hyderabad, sports injury recovery guide Gachibowli, knee shoulder surgery blog Kondapur Jubilee Hills, Dr Nithin Bejjanki blog",
        canonicalUrl: siteUrl + routePath,
        ogType: "website",
        image: absoluteAssetUrl("assets/images/banner-blog.webp", siteUrl),
        routePath,
        breadcrumbs,
        schemaGraph: [
          website,
          physician,
          clinic,
          {
            "@type": "Blog",
            "@id": siteUrl + routePath,
            url: siteUrl + routePath,
            name: "Dr. Nithin Kumar Bejjanki Orthopaedic & Sports Injury Blog",
            publisher: { "@id": siteUrl + "/#physician" },
            blogPost: (DB.blogs || []).map((b, i) => ({
              "@type": "BlogPosting",
              headline: b.title,
              url: siteUrl + "/blogs/" + getBlogSlug(b, i) + "/",
              datePublished: b.dateISO || "2026-10-01",
              image: absoluteAssetUrl(b.image, siteUrl),
              author: { "@id": siteUrl + "/#physician" }
            }))
          },
          makeBreadcrumbSchema(breadcrumbs, siteUrl)
        ]
      };
    }

    if (view === "blog") {
      const blogs = DB.blogs || [];
      let idx = 0;
      if (typeof param === "string" && isNaN(Number(param))) {
        idx = Math.max(0, blogs.findIndex((x) => x.id === param));
      } else {
        idx = Math.max(0, Math.min(blogs.length - 1, Number(param) || 0));
      }
      const b = blogs[idx] || blogs[0];
      const slug = getBlogSlug(b, idx);
      const routePath = "/blogs/" + slug + "/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Blogs", path: "/blogs/" },
        { name: b.title, path: routePath }
      ];
      const imgAbs = absoluteAssetUrl(b.image, siteUrl);
      const faqSchema = makeFaqSchema(b.faqs);
      const graph = [
        website,
        physician,
        clinic,
        {
          "@type": "BlogPosting",
          "@id": siteUrl + routePath + "#article",
          mainEntityOfPage: { "@type": "WebPage", "@id": siteUrl + routePath },
          headline: b.title,
          description: b.metaDescription || b.excerpt,
          image: imgAbs,
          datePublished: b.dateISO || "2026-10-01",
          dateModified: b.dateISO || "2026-11-25",
          author: { "@id": siteUrl + "/#physician" },
          publisher: { "@id": siteUrl + "/#clinic" },
          articleSection: b.category,
          keywords: b.keywords || b.category,
          inLanguage: "en-IN",
          spatialCoverage: (b.targetAreas || ["Hyderabad", "Kondapur"]).map((area) => ({
            "@type": "Place",
            name: area + ", Hyderabad, Telangana"
          }))
        },
        makeBreadcrumbSchema(breadcrumbs, siteUrl)
      ];
      if (faqSchema) graph.push(faqSchema);
      return {
        title: b.metaTitle || `${b.title} | Dr. Nithin Kumar Bejjanki, Hyderabad`,
        description: b.metaDescription || b.excerpt,
        keywords: b.keywords || `${b.title}, orthopaedic surgeon Hyderabad, Kondapur, Gachibowli`,
        canonicalUrl: siteUrl + routePath,
        ogType: "article",
        image: imgAbs,
        routePath,
        breadcrumbs,
        schemaGraph: graph
      };
    }

    if (view === "gallery") {
      const routePath = "/gallery/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Photo Gallery", path: routePath }
      ];
      return {
        title: "Clinical & Sports Medicine Gallery | Dr. Nithin Kumar Bejjanki, Hyderabad",
        description:
          "View clinical consultations, arthroscopy OT highlights, KIMS Hospital Kondapur facilities, international conferences, and elite athlete care by Dr. Nithin Kumar Bejjanki.",
        keywords: "Dr Nithin Kumar Bejjanki gallery, KIMS Kondapur facilities, celebrity sports doctor Hyderabad",
        canonicalUrl: siteUrl + routePath,
        ogType: "website",
        image: absoluteAssetUrl("assets/images/webp/hospital2.webp", siteUrl),
        routePath,
        breadcrumbs,
        schemaGraph: [
          website,
          physician,
          clinic,
          {
            "@type": "ImageGallery",
            "@id": siteUrl + routePath,
            url: siteUrl + routePath,
            name: "Dr. Nithin Kumar Bejjanki Photo Gallery"
          },
          makeBreadcrumbSchema(breadcrumbs, siteUrl)
        ]
      };
    }

    if (view === "videos") {
      const routePath = "/videos/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Gallery", path: "/gallery/" },
        { name: "Clinical Videos", path: routePath }
      ];
      return {
        title: "Orthopaedic & Arthroscopy Educational Videos | Dr. Nithin Kumar Bejjanki",
        description:
          "Watch educational videos on knee arthroscopy, ACL recovery timelines, Bankart shoulder stabilization, and PRP orthobiologics by Dr. Nithin Kumar Bejjanki.",
        keywords: "arthroscopy videos Hyderabad, ACL surgery video guide, Dr Nithin Bejjanki YouTube SumanTV",
        canonicalUrl: siteUrl + routePath,
        ogType: "website",
        image: absoluteAssetUrl("assets/images/webp/youtube_sumantv_interview.webp", siteUrl),
        routePath,
        breadcrumbs,
        schemaGraph: [
          website,
          physician,
          clinic,
          {
            "@type": "CollectionPage",
            "@id": siteUrl + routePath,
            url: siteUrl + routePath,
            name: "Orthopaedic & Sports Medicine Videos",
            mainEntity: (DB.videos || []).map((v) => ({
              "@type": "VideoObject",
              name: v.title,
              description: v.description,
              thumbnailUrl: absoluteAssetUrl(v.thumbnail, siteUrl),
              contentUrl: v.watchUrl,
              embedUrl: v.videoUrl,
              uploadDate: "2025-10-01"
            }))
          },
          makeBreadcrumbSchema(breadcrumbs, siteUrl)
        ]
      };
    }

    if (view === "contact") {
      const routePath = "/contact-us/";
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Contact & Appointments", path: routePath }
      ];
      return {
        title: "Contact & Book Appointment | Dr. Nithin Kumar Bejjanki — KIMS Hospital, Kondapur",
        description:
          "Book an orthopaedic or sports injury consultation with Dr. Nithin Kumar Bejjanki at KIMS Hospital, Kondapur, Hyderabad (+91-7207171115). Easy access from Gachibowli, HITEC City, Jubilee Hills, Film Nagar & Banjara Hills.",
        keywords:
          "book orthopaedic appointment Kondapur, KIMS Hospital Kondapur contact number, Dr Nithin Kumar Bejjanki phone WhatsApp, sports doctor near Gachibowli",
        canonicalUrl: siteUrl + routePath,
        ogType: "website",
        image: absoluteAssetUrl("assets/images/webp/hospital1.webp", siteUrl),
        routePath,
        breadcrumbs,
        schemaGraph: [
          website,
          physician,
          clinic,
          {
            "@type": "ContactPage",
            "@id": siteUrl + routePath,
            url: siteUrl + routePath,
            name: "Contact Dr. Nithin Kumar Bejjanki at KIMS Hospital, Kondapur"
          },
          makeBreadcrumbSchema(breadcrumbs, siteUrl)
        ]
      };
    }

    const routePath = "/";
    const breadcrumbs = [{ name: "Home", path: "/" }];
    const homeFaqSchema = makeFaqSchema((DB.seo && DB.seo.homeFaqs) || []);
    const homeGraph = [
      website,
      physician,
      clinic,
      {
        "@type": "WebPage",
        "@id": siteUrl + "/#webpage",
        url: siteUrl + "/",
        name: "Dr. Nithin Kumar Bejjanki | Orthopaedic, Arthroscopy & Sports Injury Surgeon in Hyderabad",
        isPartOf: { "@id": siteUrl + "/#website" },
        about: { "@id": siteUrl + "/#physician" },
        primaryImageOfPage: defaultImg
      },
      makeBreadcrumbSchema(breadcrumbs, siteUrl)
    ];
    if (homeFaqSchema) homeGraph.push(homeFaqSchema);
    return {
      title: "Dr. Nithin Kumar Bejjanki | Consultant Orthopaedic, Arthroscopy & Sports Injury Surgeon in Hyderabad | KIMS Kondapur",
      description:
        "Consult Dr. Nithin Kumar Bejjanki (MRCS UK, FRCS Tr & Ortho, MCh Ortho, DSEM IOC) — 24+ yrs experienced Knee, Shoulder, ACL & Robotic Orthopaedic Surgeon at KIMS Hospital, Kondapur serving Gachibowli, Jubilee Hills, Film Nagar, Banjara Hills & HITEC City.",
      keywords:
        "orthopaedic surgeon Hyderabad, sports injury doctor Gachibowli Kondapur, arthroscopy surgeon Jubilee Hills Film Nagar, ACL specialist Banjara Hills, KIMS Hospital Kondapur Dr Nithin Kumar Bejjanki",
      canonicalUrl: siteUrl + "/",
      ogType: "website",
      image: defaultImg,
      routePath,
      breadcrumbs,
      schemaGraph: homeGraph
    };
  }

  function renderMegaMenuColsHtml(DB) {
    const colsHtml = (DB.megaMenu || [])
      .map((col) => {
        const firstList = col.items
          .map(
            (item) => `
              <li>
                <a href="${esc(routeFor("condition", item.id, DB))}" class="mega-item-link" onclick="return spaNav(event, 'condition', '${esc(item.id)}')">
                  <span class="mega-bullseye" aria-hidden="true"></span>
                  <span>${esc(item.label)}</span>
                </a>
              </li>`
          )
          .join("");

        const secondBlock = col.secondHeading
          ? `<h4 class="mega-col-title spaced">${esc(col.secondHeading)}</h4>
             <ul class="mega-list">
               ${col.secondItems
                 .map(
                   (item) => `
                     <li>
                       <a href="${esc(routeFor("condition", item.id, DB))}" class="mega-item-link" onclick="return spaNav(event, 'condition', '${esc(item.id)}')">
                         <span class="mega-bullseye" aria-hidden="true"></span>
                         <span>${esc(item.label)}</span>
                       </a>
                     </li>`
                 )
                 .join("")}
             </ul>`
          : "";

        return `
          <div>
            <h4 class="mega-col-title">${esc(col.heading)}</h4>
            <ul class="mega-list">${firstList}</ul>
            ${secondBlock}
          </div>`;
      })
      .join("");

    return `<div class="mega-menu-grid">${colsHtml}</div>`;
  }

  function renderRehabDropdownHtml(DB) {
    const items = (DB.rehab || [])
      .map(
        (r, i) => `
          <a href="${esc(routeFor("rehabDetail", r.id, DB))}" class="small-dropdown-item" onclick="closeAllDropdowns(); return spaNav(event, 'rehabDetail', ${i});">
            ${esc(r.shortTitle || r.title)}
          </a>`
      )
      .join("");
    return `
      <a href="/rehab/" class="small-dropdown-item" style="font-weight:700; color: var(--teal)" onclick="closeAllDropdowns(); return spaNav(event, 'rehab');">
        All Rehab Protocols (${(DB.rehab || []).length})
      </a>
      ${items}
    `;
  }

  function renderMobileDrawerLinksHtml(DB) {
    const conditionLinks = (DB.conditions || [])
      .map(
        (c) => `
          <a href="${esc(routeFor("condition", c.id, DB))}" class="drawer-sub-item" onclick="closeMobileDrawer(); return spaNav(event, 'condition', '${esc(c.id)}');">
            ${esc(c.title)}
          </a>`
      )
      .join("");

    const rehabLinks = (DB.rehab || [])
      .map(
        (r, i) => `
          <a href="${esc(routeFor("rehabDetail", r.id, DB))}" class="drawer-sub-item" onclick="closeMobileDrawer(); return spaNav(event, 'rehabDetail', ${i});">
            ${esc(r.shortTitle || r.title)}
          </a>`
      )
      .join("");

    const chevronSvg = `<span class="drawer-chevron" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span>`;

    return `
      <a href="/" class="drawer-link-btn" onclick="closeMobileDrawer(); return spaNav(event, 'home');">Home</a>
      <a href="/about-us/" class="drawer-link-btn" onclick="closeMobileDrawer(); return spaNav(event, 'about');">About Us</a>
      <div>
        <button type="button" id="mobileConditionsToggleBtn" class="drawer-link-btn" aria-expanded="false" onclick="toggleMobileSubmenu('conditions')">
          <span>Conditions (${(DB.conditions || []).length})</span>
          ${chevronSvg}
        </button>
        <div class="drawer-accordion" id="mobileSubConditions">
          <div class="drawer-accordion-inner">
            <div class="drawer-sub-conditions">
              <a href="/conditions/" class="drawer-sub-item" style="font-weight:700; color: var(--teal)" onclick="closeMobileDrawer(); return spaNav(event, 'conditions');">
                View All ${(DB.conditions || []).length} Conditions &rarr;
              </a>
              ${conditionLinks}
            </div>
          </div>
        </div>
      </div>
      <div>
        <button type="button" id="mobileRehabToggleBtn" class="drawer-link-btn" aria-expanded="false" onclick="toggleMobileSubmenu('rehab')">
          <span>Rehab (${(DB.rehab || []).length})</span>
          ${chevronSvg}
        </button>
        <div class="drawer-accordion" id="mobileSubRehab">
          <div class="drawer-accordion-inner">
            <div class="drawer-sub-conditions">
              <a href="/rehab/" class="drawer-sub-item" style="font-weight:700; color: var(--teal)" onclick="closeMobileDrawer(); return spaNav(event, 'rehab');">
                View All ${(DB.rehab || []).length} Rehab Protocols &rarr;
              </a>
              ${rehabLinks}
            </div>
          </div>
        </div>
      </div>
      <a href="/blogs/" class="drawer-link-btn" onclick="closeMobileDrawer(); return spaNav(event, 'blogs');">Blogs</a>
      <div>
        <button type="button" id="mobileGalleryToggleBtn" class="drawer-link-btn" aria-expanded="false" onclick="toggleMobileSubmenu('gallery')">
          <span>Gallery</span>
          ${chevronSvg}
        </button>
        <div class="drawer-accordion" id="mobileSubGallery">
          <div class="drawer-accordion-inner">
            <div class="drawer-sub-conditions">
              <a href="/gallery/" class="drawer-sub-item" onclick="closeMobileDrawer(); return spaNav(event, 'gallery');">
                Photo Gallery
              </a>
              <a href="/videos/" class="drawer-sub-item" onclick="closeMobileDrawer(); return spaNav(event, 'videos');">
                Gallery Videos
              </a>
            </div>
          </div>
        </div>
      </div>
      <a href="/contact-us/" class="drawer-link-btn" onclick="closeMobileDrawer(); return spaNav(event, 'contact');">Contact Us</a>
    `;
  }

  function renderStatsBarHtml() {
    /* NMC Guideline (Clause 8.1(iii)): Success rates, feedback percentages, and patient counts removed:
       - 99% Success Rate
       - 98% Positive feedback
       - 17K+ Satisfied Patients
    */
    return `
      <section class="stats-section" aria-label="Clinical Qualifications and Experience">
        <div class="stats-card-box">
          <div class="stat-item">
            <div class="stat-num" data-count-target="24" data-count-suffix="+">24+</div>
            <div class="stat-label">Years Of Experience</div>
          </div>
          <div class="stat-item">
            <div class="stat-num">FRCS</div>
            <div class="stat-label">(Tr &amp; Ortho), UK</div>
          </div>
          <div class="stat-item">
            <div class="stat-num">DSEM</div>
            <div class="stat-label">IOC Sports Medicine</div>
          </div>
          <div class="stat-item">
            <div class="stat-num" data-count-target="26" data-count-suffix="">26</div>
            <div class="stat-label">Conditions &amp; Procedures</div>
          </div>
        </div>
      </section>`;
  }

  function renderHospitalHighlightHtml(bp) {
    return `
      <section class="hospital-highlight-section" data-reveal="up" aria-label="KIMS Hospital Kondapur Highlight">
        <div class="hospital-highlight-header">
          <span class="hospital-highlight-eyebrow">Practicing At</span>
          <h2>KIMS Hospital, Kondapur, Hyderabad</h2>
          <p>Advanced orthopaedic &amp; arthroscopy center equipped with modern modular OTs and sports rehabilitation, serving Kondapur, Gachibowli, HITEC City, Jubilee Hills, Film Nagar &amp; Banjara Hills.</p>
        </div>
        <div class="hospital-highlight-grid">
          <article class="hospital-photo-card" onclick="openDirectPhotoModal('assets/images/webp/hospital2.webp', 'KIMS Hospitals, Kondapur — Campus Elevation', 'State-of-the-art KIMS Hospitals Campus at Kondapur, Hyderabad')">
            <div class="hospital-photo-media">
              <img src="${esc(assetUrl("assets/images/webp/hospital2.webp", bp))}" alt="KIMS Hospitals Kondapur Campus Exterior" loading="lazy" decoding="async" />
              <span class="hospital-photo-badge">KIMS Kondapur Campus</span>
            </div>
            <div class="hospital-photo-meta">
              <h3>Surgical &amp; Outpatient Tower</h3>
              <p>Dedicated orthopaedic clinics, MRI diagnostics &amp; laminar-flow arthroscopy suites.</p>
            </div>
          </article>
          <article class="hospital-photo-card" onclick="openDirectPhotoModal('assets/images/webp/hospital1.webp', 'KIMS Hospitals, Kondapur — Flagship Launch', 'Flagship KIMS Hospitals multi-speciality centre at Kondapur, Hyderabad')">
            <div class="hospital-photo-media">
              <img src="${esc(assetUrl("assets/images/webp/hospital1.webp", bp))}" alt="KIMS Hospitals Kondapur Unveiling" loading="lazy" decoding="async" />
              <span class="hospital-photo-badge">Mon – Sat OPD</span>
            </div>
            <div class="hospital-photo-meta">
              <h3>Kondapur Medical Hub</h3>
              <p>KIMS Hospital, Kondapur, Hyderabad, Telangana 500084 &bull; +91-7207171115</p>
            </div>
          </article>
        </div>
      </section>`;
  }

  function buildReviewCardHtml(r, idx, expandedReviews, bp) {
    const starSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="#f59e0b"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>`;
    const verifiedSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="#3b82f6"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
    const isExpanded = !!(expandedReviews && expandedReviews[idx]);
    const needsTrim = r.text.length > 135;
    const textDisplay = isExpanded || !needsTrim ? r.text : r.text.slice(0, 132) + "...";
    return `
      <article class="review-card" data-review-idx="${idx}">
        <div class="review-top">
          <div class="review-author-group">
            <div class="review-avatar">${esc(r.avatar || r.name[0])}</div>
            <div>
              <div class="review-name">${esc(r.name)}</div>
              <div class="review-date">${esc(r.date || "1 year ago")}</div>
            </div>
          </div>
          <img src="${esc(assetUrl("assets/images/icon.svg", bp))}" alt="Google" width="20" height="20" />
        </div>
        <div class="review-stars-verified">
          ${starSvg.repeat(5)}
          <span style="margin-left: 3px; display:inline-flex">${verifiedSvg}</span>
        </div>
        <p class="review-body">${esc(textDisplay)}</p>
        ${
          needsTrim
            ? `<button type="button" class="review-read-more" onclick="toggleReviewExpand(${idx})">${
                isExpanded ? "Show less" : "Read more"
              }</button>`
            : `<span style="font-size: 12px; color: #64748b; margin-top: auto">${esc(r.tag)}</span>`
        }
      </article>`;
  }

  function renderTestimonialsHtml(DB, options) {
    const opts = options || {};
    const bp = opts.basePrefix;
    const reviews = DB.reviews || [];
    const len = reviews.length || 1;
    const offset = opts.currentReviewOffset || 0;
    const railIdx = len + (offset % len);
    const strip = [...reviews, ...reviews, ...reviews];
    const cardsHtml = strip
      .map((r, rawIdx) => buildReviewCardHtml(r, rawIdx % len, opts.expandedReviews, bp))
      .join("");

    const fStar = esc(assetUrl("assets/images/f.svg", bp));

    return `
      <section class="testimonials-section">
        <div class="testimonials-header">
          <div class="testimonials-eyebrow">Testimonials</div>
          <h2>What Our <span>Patients</span> Say</h2>
        </div>

        <div class="trustindex-layout">
          <div class="trustindex-summary">
            <div class="ti-excellent">EXCELLENT</div>
            <div class="ti-stars-row">
              <img src="${fStar}" alt="" width="24" height="24" />
              <img src="${fStar}" alt="" width="24" height="24" />
              <img src="${fStar}" alt="" width="24" height="24" />
              <img src="${fStar}" alt="" width="24" height="24" />
              <img src="${fStar}" alt="" width="24" height="24" />
            </div>
            <div class="ti-based-on">Based on <strong>1,151 reviews</strong></div>
            <img src="${esc(assetUrl("assets/images/logo.svg", bp))}" alt="Google" class="ti-google-wordmark" />
          </div>

          <div class="reviews-slider-wrap" onmouseenter="pauseTestimonialsAuto()" onmouseleave="startTestimonialsAuto()">
            <button type="button" class="slider-arrow-btn" aria-label="Previous Review" onclick="stepReviews(-1, true)">&#8249;</button>
            <div class="reviews-viewport">
              <div class="reviews-rail no-anim" id="reviewsRail" style="--slide-idx:${railIdx}">${cardsHtml}</div>
            </div>
            <button type="button" class="slider-arrow-btn" aria-label="Next Review" onclick="stepReviews(1, true)">&#8250;</button>
          </div>
        </div>
      </section>`;
  }

  function renderHomeGuidesStripHtml(DB, bp) {
    const blogs = DB.blogs || [];
    const featured = blogs.slice(3, 6).length ? blogs.slice(3, 6) : blogs.slice(0, 3);
    const cards = featured
      .map((b) => {
        const idx = blogs.indexOf(b);
        const href = routeFor("blog", b.id, DB);
        return `
          <article class="blog-card" data-reveal="up">
            <img src="${esc(assetUrl(b.image, bp))}" alt="${esc(b.title)}" loading="lazy" decoding="async" />
            <div class="blog-card-body">
              <div class="blog-card-meta">${esc(b.category)} &bull; ${esc(b.readTime)}</div>
              <h3><a href="${esc(href)}" onclick="return spaNav(event, 'blog', ${idx})">${esc(b.title)}</a></h3>
              <p>${esc(b.excerpt)}</p>
              <a href="${esc(href)}" class="blog-read-btn" onclick="return spaNav(event, 'blog', ${idx})">Read Guide</a>
            </div>
          </article>`;
      })
      .join("");

    return `
      <section class="home-guides-section" data-reveal="up" aria-label="Hyderabad Orthopaedic Patient Guides">
        <div class="testimonials-header">
          <div class="testimonials-eyebrow">Patient Education &amp; Local Guides</div>
          <h2>Hyderabad <span>Orthopaedic</span> Insights</h2>
        </div>
        <div class="blogs-grid-wrap" style="margin-top: 24px; margin-bottom: 28px;">${cards}</div>
        <div class="center-cta-wrap" style="margin-top: 10px;">
          <a href="/blogs/" class="btn-teal-pill" onclick="return spaNav(event, 'blogs')">
            Explore All ${blogs.length} Patient Guides &raquo;
          </a>
        </div>
      </section>`;
  }

  function renderServiceAreasAndFaqsHtml(DB) {
    const areas = (DB.seo && DB.seo.serviceAreas) || [];
    const faqs = (DB.seo && DB.seo.homeFaqs) || [];
    const areaBadges = areas
      .map((area) => `<span class="seo-area-chip">${esc(area)}</span>`)
      .join("");
    const faqItems = faqs
      .map(
        (f, i) => `
          <details class="aeo-faq-item" ${i === 0 ? "open" : ""}>
            <summary class="aeo-faq-q">${esc(f.q)}</summary>
            <div class="aeo-faq-a">${esc(f.a)}</div>
          </details>`
      )
      .join("");

    return `
      <section class="seo-aeo-band" data-reveal="up" aria-label="Hyderabad Areas Served and Frequently Asked Questions">
        <div class="seo-aeo-inner">
          <div class="seo-areas-block">
            <span class="hospital-highlight-eyebrow">West &amp; Central Hyderabad Catchment</span>
            <h2>Orthopaedic &amp; Sports Injury Care Across Hyderabad</h2>
            <p class="seo-areas-desc">
              Conveniently located at <strong>KIMS Hospital, Kondapur</strong>, Dr. Nithin Kumar Bejjanki provides rapid diagnostic evaluation, keyhole arthroscopy, robotic joint care, and sports rehabilitation for patients across Hyderabad’s leading residential, corporate, and sporting hubs:
            </p>
            <div class="seo-areas-chips">${areaBadges}</div>
          </div>

          <div class="aeo-faq-block">
            <h2 class="aeo-faq-heading">Frequently Asked Questions</h2>
            <div class="aeo-faq-list">${faqItems}</div>
          </div>
        </div>
      </section>`;
  }

  function renderMapHtml(DB) {
    return `
      <section class="map-section" aria-label="Clinic Location Map">
        <a href="${esc(DB.doctor.googleMapsUrl)}" target="_blank" rel="noopener" class="map-open-badge">
          Open in Maps &#8599;
        </a>
        <iframe
          src="${esc(DB.doctor.mapEmbedUrl)}"
          title="KIMS Hospital Kondapur Location"
          referrerpolicy="no-referrer-when-downgrade"
          allowfullscreen
        ></iframe>
      </section>`;
  }

  function renderHomeView(DB, options) {
    const opts = options || {};
    const bp = opts.basePrefix;
    const regNo = DB && DB.doctor && DB.doctor.registrationNumber ? DB.doctor.registrationNumber : "";
    const regCouncil = (DB && DB.doctor && DB.doctor.registrationCouncil) || "Medical Registration No.";
    const regHtml = regNo
      ? `<br /><span>${esc(regCouncil)} Reg. No.: <strong>${esc(regNo)}</strong></span>`
      : `<!-- NMC Explanation III: Add Medical Registration Number in site-data.js (doctor.registrationNumber) -->`;
    return `
      <!-- Dark Teal Hero Section (Layered Ring + Backdrop) -->
      <section class="home-hero-section">
        <div class="hero-teal-backdrop" aria-hidden="true"></div>
        <div class="site-container home-hero-inner">
          <div class="hero-left-copy">
            <h1>Dr. Nithin Kumar Bejjanki</h1>
            <p>
              MRCS (UK), FRCS (Tr &amp; Ortho), MCh Ortho, DSEM (International Olympic Committee), Fellowship Shoulder (UK), Fellowship Knee (UK) &bull; Consultant Orthopaedic, Arthroscopy &amp; Sports Injury Surgeon at KIMS Hospital, Kondapur, Hyderabad${regHtml}
            </p>
            <div class="hero-btn-group">
              <button type="button" class="btn-hero-outline" onclick="openBookingModal()">
                Book Appointment
              </button>
              <a href="/conditions/" class="btn-hero-solid" onclick="return spaNav(event, 'conditions')">
                Conditions We Treat
              </a>
            </div>
          </div>

          <div class="hero-right-portrait">
            <div class="hero-green-orb" aria-hidden="true"></div>
            <div class="hero-white-circle hero-circle-ring">
              <div class="hero-circle-inner">
                <img
                  src="${esc(assetUrl(DB.doctor.heroPortrait, bp))}"
                  alt="Dr. Nithin Kumar Bejjanki — Orthopaedic & Sports Injury Surgeon in Hyderabad"
                  fetchpriority="high"
                  decoding="sync"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Alternating Checkerboard Information Sections -->
      <section class="checker-wrapper">
        <div class="checker-row" data-reveal="up">
          <div class="checker-teal-box">
            <h2>Clinical Care &amp; Training</h2>
            <p>
              Dr. Nithin Kumar Bejjanki is an internationally trained Consultant Orthopaedic Surgeon with <strong>24 years of experience</strong>, specialising in <strong>arthroscopy, sports injuries, complex knee and shoulder conditions, cartilage regeneration, and robotic-assisted surgeries</strong>. With fellowship training in the UK, he applies evidence-based surgical techniques to patient care.
            </p>
            <p>
              With clinical experience treating <strong>competitive athletes, national players, and complex trauma cases</strong>, he is committed to <strong>ethical practice and surgical precision</strong>. His consultations serve patients across Kondapur, Gachibowli, Jubilee Hills, Film Nagar, and Banjara Hills.
            </p>
            <p>
              With a focus on <strong>evidence-based treatments</strong> and structured rehabilitation, Dr. Nithin works with patients toward functional recovery, return to activity, and long-term joint health.
            </p>
            <a href="/about-us/" class="checker-cta-link" onclick="return spaNav(event, 'about')">
              Read More &raquo;
            </a>
          </div>
          <div class="checker-photo-box">
            <img src="${esc(assetUrl("assets/images/webp/At-Belgium.webp", bp))}" alt="Dr. Nithin Kumar Bejjanki with international surgical colleagues" loading="lazy" decoding="async" />
          </div>
        </div>

        <div class="checker-row reverse-mobile" data-reveal="up">
          <div class="checker-photo-box">
            <img src="${esc(assetUrl("assets/images/webp/IMG_3700.webp", bp))}" alt="Dr. Nithin Kumar Bejjanki with Olympic medallist PV Sindhu" loading="lazy" decoding="async" />
          </div>
          <div class="checker-teal-box">
            <h2>Sports Injury &amp; Orthopaedic Expertise</h2>
            <ul>
              <li>Specialist in <strong>ACL surgery, meniscus repair, cartilage regeneration, and ligament reconstruction</strong></li>
              <li>Advanced <strong>arthroscopy for knee, shoulder, ankle, and elbow</strong></li>
              <li>Expert in <strong>shoulder pain, frozen shoulder, rotator cuff repair, dislocations, and replacements</strong></li>
              <li><strong>Robotic surgeries</strong> for precision and faster recovery</li>
              <li><strong>Regenerative therapies</strong> including biologics and healing-focused treatments</li>
            </ul>
          </div>
        </div>

        <div class="checker-row" data-reveal="up">
          <div class="checker-left-stack">
            <div class="checker-teal-box">
              <h2>Services &amp; Treatments</h2>
              <ul>
                <li>Keyhole surgeries of knee, shoulder, ankle &amp; complex ligament reconstructions</li>
                <li>Diagnosis and treatment for <strong>sports injuries, arthritis, and complex joint problems</strong></li>
                <li>Shoulder and knee replacement surgeries with advanced minimally invasive techniques</li>
                <li>Robotic-assisted and arthroscopic procedures for greater accuracy and outcomes</li>
                <li>Personalised rehabilitation and recovery programmes for athletes and active individuals</li>
              </ul>
            </div>
            <a href="/conditions/" class="checker-all-services-bar" onclick="return spaNav(event, 'conditions')">
              All Services &raquo;
            </a>
          </div>
          <div class="checker-photo-box">
            <img src="${esc(assetUrl("assets/images/webp/IMG_3701.webp", bp))}" alt="Dr. Nithin Kumar Bejjanki with Sachin Tendulkar" loading="lazy" decoding="async" />
          </div>
        </div>

        <div class="checker-row reverse-mobile" data-reveal="up">
          <div class="checker-photo-box">
            <img
              src="${esc(assetUrl("assets/images/webp/WhatsApp-Image-2025-09-12-at-5.00.50-PM-1-768x431.webp", bp))}"
              alt="Dr. Nithin Kumar Bejjanki speaking at International Olympic Committee platform"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="checker-teal-box">
            <h2>Accessible Treatment</h2>
            <p>
              Patients can choose to pay directly or use private health insurance for consultations and procedures.
            </p>
            <p>
              Dr. Nithin Kumar Bejjanki offers <strong>transparent, ethical, and affordable treatment plans</strong> with rapid access to expert care and a clear diagnosis. Flexible options allow patients to plan treatment and recovery with confidence.
            </p>
          </div>
        </div>
      </section>

      <div data-reveal="scale">${renderStatsBarHtml()}</div>

      <section class="services-banner-header" data-reveal="up">
        <h2>Our Services</h2>
      </section>

      <section class="home-services-grid">
        <article class="home-service-card" data-reveal="up" style="--reveal-delay: 40ms" onclick="navigateCondition('elite-sports-injury-management')">
          <img src="${esc(assetUrl("assets/images/435829-68b7a10c64179-768x512.webp", bp))}" alt="Elite Sports Injury Management" loading="lazy" decoding="async" />
          <h3><a href="${esc(routeFor("condition", "elite-sports-injury-management", DB))}" onclick="event.stopPropagation(); return spaNav(event, 'condition', 'elite-sports-injury-management')">Elite Sports Injury Management</a></h3>
          <p>
            Comprehensive treatment for athletes, addressing ligament, cartilage, and shoulder injuries with advanced surgeries, rehabilitation, and rapid return-to-sport solutions.
          </p>
        </article>

        <article class="home-service-card is-highlighted" data-reveal="up" style="--reveal-delay: 120ms" onclick="navigateCondition('shoulder-arthroscopy')">
          <img src="${esc(assetUrl("assets/images/webp/59166653_arthroscopy_shoulder_18-1-e1758697141798.webp", bp))}" alt="Shoulder Arthroscopy" loading="lazy" decoding="async" />
          <h3><a href="${esc(routeFor("condition", "shoulder-arthroscopy", DB))}" onclick="event.stopPropagation(); return spaNav(event, 'condition', 'shoulder-arthroscopy')">Shoulder Arthroscopy</a></h3>
          <p>
            Minimally invasive shoulder arthroscopy to relieve pain, repair rotator cuff tears and instability, and restore shoulder strength, function, and mobility safely.
          </p>
        </article>

        <article class="home-service-card" data-reveal="up" style="--reveal-delay: 200ms" onclick="navigateCondition('knee-arthroscopy')">
          <img src="${esc(assetUrl("assets/images/17617-68b7aaceedb11-768x512.webp", bp))}" alt="Knee Arthroscopy" loading="lazy" decoding="async" />
          <h3><a href="${esc(routeFor("condition", "knee-arthroscopy", DB))}" onclick="event.stopPropagation(); return spaNav(event, 'condition', 'knee-arthroscopy')">Knee Arthroscopy</a></h3>
          <p>
            Minimally invasive knee surgery to repair ligaments, meniscus, cartilage, and other injuries, ensuring faster recovery and improved joint function.
          </p>
        </article>
      </section>

      <div class="center-cta-wrap" data-reveal="up">
        <a href="/conditions/" class="btn-teal-pill" onclick="return spaNav(event, 'conditions')">
          All Services &amp; Conditions &raquo;
        </a>
      </div>

      <!-- NMC Guideline (Explanation V): Patient testimonials/reviews section commented out -->
      ${"" /* <div id="homeTestimonialsMount" data-reveal="up">${renderTestimonialsHtml(DB, opts)}</div> */}

      ${renderHomeGuidesStripHtml(DB, bp)}

      ${renderHospitalHighlightHtml(bp)}

      ${renderServiceAreasAndFaqsHtml(DB)}

      <div data-reveal="up">${renderMapHtml(DB)}</div>
    `;
  }

  function renderAboutView(DB, options) {
    const bp = options && options.basePrefix;
    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-spine.webp", bp))}')">
        <div class="subpage-banner-inner split" data-reveal="up">
          <div>
            <h1>About Us</h1>
            <div class="subpage-breadcrumb">
              <a href="/" onclick="return spaNav(event, 'home')">Home</a>
              <span>&rsaquo;</span>
              <span>About Us</span>
            </div>
          </div>
          <p class="subpage-banner-subtitle">
            Globally trained orthopaedic surgeon in Hyderabad, specializing in sports injuries, arthroscopy, shoulder, knee, and robotic surgeries at KIMS Hospital, Kondapur.
          </p>
        </div>
      </section>

      <section class="about-intro-header" data-reveal="up">
        <h2 class="about-name-title" id="aboutTypingHeading">
          <span class="type-teal" id="aboutTypeTeal">Dr. Nithin Kumar</span>
          <span class="type-navy" id="aboutTypeNavy">Bejjanki</span>
          <span class="type-cursor" aria-hidden="true"></span>
        </h2>
        <p class="about-creds-line">
          MRCS (UK), FRCS (Tr &amp; Ortho), MCh Ortho, DSEM (International Olympic Committee).<br />
          Fellowship Shoulder (UK), Fellowship Knee (UK).${
            DB && DB.doctor && DB.doctor.registrationNumber
              ? `<br />${esc(DB.doctor.registrationCouncil || "Medical Registration No.")}: <strong>${esc(DB.doctor.registrationNumber)}</strong>`
              : `<!-- NMC Explanation III: Add Medical Registration Number in site-data.js (doctor.registrationNumber) -->`
          }
        </p>
      </section>

      <section class="about-split-wrap" data-reveal="up">
        <div class="about-bio-panel">
          <p>
            Dr. Nithin is a Consultant Orthopaedic Surgeon with training in Complex Shoulder Injuries, Complex Knee Injuries, Advanced Arthroscopy surgeries, Shoulder replacements, Knee realignment &amp; Cartilage Regeneration.
          </p>
          <p>
            Dr. Nithin Kumar Bejjanki specialises in Arthroscopy and Sports Injuries, with clinical experience treating competitive national and international sports professionals.
          </p>
          <p>
            Because of his interest in teaching, Dr. Nithin is an accomplished speaker at national conferences, author of books, and heads the fellowship programme to train junior surgeons in Arthroscopy. His surgical training was carried out at renowned centres in Birmingham, Sheffield, Yorkshire, and London — completing the prestigious Calvert Shoulder Fellowship under Dr. Andrew Wallace and Knee Fellowship under Dr. Andy Williams.
          </p>
          <p>
            Health and fitness play a big part in Dr. Nithin's leisure time. He is a former national Lawn tennis player. Practicing at KIMS Hospital, Kondapur, Hyderabad, he serves patients across Gachibowli, Jubilee Hills, Film Nagar, Banjara Hills, HITEC City, and Financial District.
          </p>
        </div>
        <div class="about-portrait-box">
          <img src="${esc(assetUrl("assets/images/img-3255-68b6bd668aa62.webp", bp))}" alt="Dr. Nithin Kumar Bejjanki FRCS Orthopaedic Surgeon" loading="lazy" decoding="async" />
        </div>
      </section>

      <section class="guiding-section">
        <h2 class="guiding-heading" data-reveal="up">Guiding Path to Exceptional Care</h2>
        <div class="mvv-grid">
          <div class="mvv-card" data-reveal="up" style="--reveal-delay: 40ms" tabindex="0" onclick="this.classList.toggle('is-flipped')">
            <div class="mvv-card-inner">
              <div class="mvv-card-front" style="background-image: url('${esc(assetUrl("assets/images/about-mission.webp", bp))}')">
                <span>Mission</span>
              </div>
              <div class="mvv-card-back">
                <h3>Our Mission</h3>
                <p>${esc(DB.doctor.mission)}</p>
              </div>
            </div>
          </div>

          <div class="mvv-card" data-reveal="up" style="--reveal-delay: 120ms" tabindex="0" onclick="this.classList.toggle('is-flipped')">
            <div class="mvv-card-inner">
              <div class="mvv-card-front" style="background-image: url('${esc(assetUrl("assets/images/about-vision.webp", bp))}')">
                <span>Vision</span>
              </div>
              <div class="mvv-card-back">
                <h3>Our Vision</h3>
                <p>${esc(DB.doctor.vision)}</p>
              </div>
            </div>
          </div>

          <div class="mvv-card" data-reveal="up" style="--reveal-delay: 200ms" tabindex="0" onclick="this.classList.toggle('is-flipped')">
            <div class="mvv-card-inner">
              <div class="mvv-card-front" style="background-image: url('${esc(assetUrl("assets/images/about-values.webp", bp))}')">
                <span>Values</span>
              </div>
              <div class="mvv-card-back">
                <h3>Our Values</h3>
                <p>${esc(DB.doctor.values)}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div data-reveal="scale">${renderStatsBarHtml()}</div>
    `;
  }

  function renderConditionCardsHtml(list, DB, revealImmediate, bp) {
    if (!list.length) {
      return `<p style="grid-column: 1/-1; text-align:center; padding: 30px;">No conditions matched your search.</p>`;
    }
    return list
      .map((c, i) => {
        const href = routeFor("condition", c.id, DB);
        const revealAttr = revealImmediate
          ? `class="condition-grid-card is-revealed"`
          : `class="condition-grid-card" data-reveal="up" style="--reveal-delay:${(i % 3) * 60}ms"`;
        return `
          <article ${revealAttr} onclick="navigateCondition('${esc(c.id)}')">
            <img src="${esc(assetUrl(c.localImage || c.image, bp))}" alt="${esc(c.title)}" loading="lazy" decoding="async" />
            <h3><a href="${esc(href)}" onclick="event.stopPropagation(); return spaNav(event, 'condition', '${esc(c.id)}')">${esc(c.title)}</a></h3>
            <p>${esc(c.tagline)}</p>
          </article>`;
      })
      .join("");
  }

  function renderConditionsView(DB, state) {
    const bp = state && state.basePrefix;
    const filter = (state && state.filter) || "All";
    const query = (state && state.query) || "";
    const categories = ["All", ...new Set((DB.conditions || []).map((c) => c.category))];
    const q = query.trim().toLowerCase();
    const list = (DB.conditions || []).filter((c) => {
      const matchesCat = filter === "All" || c.category === filter;
      const matchesQuery =
        !q || c.title.toLowerCase().includes(q) || (c.tagline || "").toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    const pillsHtml = categories
      .map(
        (cat) => `
          <button
            type="button"
            class="filter-pill-btn ${filter === cat ? "active" : ""}"
            onclick="setConditionFilter('${esc(cat)}')"
          >
            ${cat === "All" ? `All Conditions (${DB.conditions.length})` : esc(cat)}
          </button>`
      )
      .join("");

    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-runner.webp", bp))}')">
        <div class="subpage-banner-inner centered" data-reveal="up">
          <h1>Conditions</h1>
          <div class="subpage-breadcrumb" style="justify-content: center">
            <a href="/" onclick="return spaNav(event, 'home')">Home</a>
            <span>&rsaquo;</span>
            <span>Conditions</span>
          </div>
        </div>
      </section>

      <div class="conditions-controls-bar" data-reveal="up">
        <div class="condition-filter-pills">${pillsHtml}</div>
        <input
          type="search"
          class="condition-search-box"
          placeholder="Search condition or surgery..."
          value="${esc(query)}"
          oninput="setConditionSearch(this.value)"
        />
      </div>

      <section class="conditions-cards-grid" id="conditionsGridMount">
        ${renderConditionCardsHtml(list, DB, false, bp)}
      </section>
    `;
  }

  function renderConditionDetailView(DB, condParam, activeTab, options) {
    const bp = options && options.basePrefix;
    const cond = (DB.conditions || []).find((c) => c.id === condParam) || DB.conditions[0];
    const currentTab = activeTab || "symptomsTab";
    const tabLabels = [
      { key: "symptomsTab", label: "Symptoms & Conditions Treated" },
      { key: "treatmentsTab", label: "Treatment Options" },
      { key: "procedureTab", label: "Procedure Details" },
      { key: "faqsTab", label: "FAQs & Recovery" }
    ];
    const activeTabData = (cond.tabData && cond.tabData[currentTab]) || {};

    const tabsNavHtml = tabLabels
      .map(
        (t) => `
          <button
            type="button"
            class="cond-tab-btn ${currentTab === t.key ? "active" : ""}"
            onclick="switchConditionTab('${t.key}')"
          >
            ${esc(t.label)}
          </button>`
      )
      .join("");

    const itemsHtml =
      Array.isArray(activeTabData.items) && activeTabData.items.length
        ? `<ul>${activeTabData.items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`
        : "";

    const parsedFaqs = parseConditionFaqs(cond);
    const faqHtml = parsedFaqs.length
      ? `<section class="blog-faq-section" data-reveal="up" style="max-width:1180px; margin: 36px auto 52px; padding: 0 20px;">
           <h2 style="color:var(--navy); font-size:24px; margin:0 0 18px;">${esc(cond.title)} — Frequently Asked Questions</h2>
           <div class="aeo-faq-list">
             ${parsedFaqs
               .map(
                 (f, idx) => `
                 <details class="aeo-faq-item" ${idx === 0 ? "open" : ""}>
                   <summary class="aeo-faq-q">${esc(f.q)}</summary>
                   <div class="aeo-faq-a">${esc(f.a)}</div>
                 </details>`
               )
               .join("")}
           </div>
         </section>`
      : "";

    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-runner.webp", bp))}')">
        <div class="subpage-banner-inner split" data-reveal="up">
          <div>
            <h1>${esc(cond.title)}</h1>
            <div class="subpage-breadcrumb">
              <a href="/" onclick="return spaNav(event, 'home')">Home</a>
              <span>&rsaquo;</span>
              <a href="/conditions/" onclick="return spaNav(event, 'conditions')">Conditions</a>
              <span>&rsaquo;</span>
              <span>${esc(cond.title)}</span>
            </div>
          </div>
          <p class="subpage-banner-subtitle">${esc(cond.tagline)}</p>
        </div>
      </section>

      <section class="condition-intro-section" data-reveal="up">
        <div class="condition-intro-image">
          <img src="${esc(assetUrl(cond.localImage || cond.image, bp))}" alt="${esc(cond.title)}" decoding="async" />
        </div>
        <div class="condition-intro-text">
          <p>${esc(cond.overview)}</p>
          <p style="font-size:14px; color:var(--text-muted); margin-top:10px;">
            Consultations available with <strong>Dr. Nithin Kumar Bejjanki</strong> at <strong>KIMS Hospital, Kondapur, Hyderabad</strong> (serving Gachibowli, Jubilee Hills, Film Nagar, Banjara Hills, HITEC City &amp; Financial District).
          </p>
          <div class="condition-detail-actions">
            <button type="button" class="btn-book-nav" onclick="openBookingModal('${esc(cond.title)}')">
              Book Consultation for This Condition
            </button>
          </div>
        </div>
      </section>

      <section class="condition-tabs-band" data-reveal="up">
        <div class="condition-tabs-inner">
          <div class="condition-tabs-nav">${tabsNavHtml}</div>
          <div class="condition-tab-panel">
            ${activeTabData.intro ? `<p>${esc(activeTabData.intro)}</p>` : ""}
            ${itemsHtml}
            ${activeTabData.outro ? `<p>${esc(activeTabData.outro)}</p>` : ""}
          </div>

          <div class="condition-back-strip">
            <a href="/conditions/" class="btn-back-white" onclick="return spaNav(event, 'conditions')">
              &larr; All Conditions &amp; Services
            </a>
            <button type="button" class="btn-hero-outline" onclick="openBookingModal('${esc(cond.title)}')">
              Schedule Evaluation at KIMS Kondapur
            </button>
          </div>
        </div>
      </section>

      ${faqHtml}
    `;
  }

  function renderRehabView(DB, state) {
    const bp = state && state.basePrefix;
    const filter = (state && state.filter) || "All";
    const list = DB.rehab || [];
    const categories = ["All", ...new Set(list.map((r) => r.category))];
    const filtered = list.filter((r) => filter === "All" || r.category === filter);

    const pillsHtml = categories
      .map(
        (cat) => `
          <button
            type="button"
            class="filter-pill-btn ${filter === cat ? "active" : ""}"
            onclick="setRehabFilter('${esc(cat)}')"
          >
            ${cat === "All" ? `All Rehab Protocols (${list.length})` : esc(cat)}
          </button>`
      )
      .join("");

    const cardsHtml = filtered
      .map((r, i) => {
        const origIdx = list.indexOf(r);
        const href = routeFor("rehabDetail", r.id, DB);
        return `
          <article class="blog-card" data-reveal="up" style="--reveal-delay:${(i % 3) * 70}ms">
            <img src="${esc(assetUrl(r.image, bp))}" alt="${esc(r.title)}" loading="lazy" decoding="async" />
            <div class="blog-card-body">
              <div class="blog-card-meta">${esc(r.category)} &bull; ${esc(r.duration)}</div>
              <h3><a href="${esc(href)}" onclick="return spaNav(event, 'rehabDetail', ${origIdx})">${esc(r.title)}</a></h3>
              <p>${esc(r.excerpt)}</p>
              <a href="${esc(href)}" class="blog-read-btn" onclick="return spaNav(event, 'rehabDetail', ${origIdx})">
                View Protocol
              </a>
            </div>
          </article>`;
      })
      .join("");

    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-runner.webp", bp))}')">
        <div class="subpage-banner-inner centered" data-reveal="up">
          <h1>Rehabilitation Protocols</h1>
          <div class="subpage-breadcrumb" style="justify-content: center">
            <a href="/" onclick="return spaNav(event, 'home')">Home</a>
            <span>&rsaquo;</span>
            <span>Rehab</span>
          </div>
        </div>
      </section>

      <div class="conditions-controls-bar" data-reveal="up" style="justify-content:center;">
        <div class="condition-filter-pills">${pillsHtml}</div>
      </div>

      <section class="blogs-grid-wrap">${cardsHtml}</section>
    `;
  }

  function renderSingleRehabView(DB, rehabParam, options) {
    const bp = options && options.basePrefix;
    const list = DB.rehab || [];
    let idx = 0;
    if (typeof rehabParam === "string" && isNaN(Number(rehabParam))) {
      idx = Math.max(0, list.findIndex((x) => x.id === rehabParam));
    } else {
      idx = Math.max(0, Math.min(list.length - 1, Number(rehabParam) || 0));
    }
    const r = list[idx] || list[0];

    const generalHtml = r.generalConsiderations
      ? `<section class="rehab-principles-box" data-reveal="up">
           <h2>${esc(r.generalConsiderations.heading || "General Considerations")}</h2>
           ${(r.generalConsiderations.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}
           ${
             r.generalConsiderations.items && r.generalConsiderations.items.length
               ? `<ul>${r.generalConsiderations.items.map((it) => `<li>${esc(it)}</li>`).join("")}</ul>`
               : ""
           }
         </section>`
      : "";

    const phasesHtml = (r.phases || [])
      .map((ph) => {
        const goalsHtml =
          ph.goals && ph.goals.length
            ? `<div class="rehab-goals-box">
                 <strong>Phase Goals</strong>
                 <ul>${ph.goals.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
               </div>`
            : "";

        const groupsHtml = (ph.groups || [])
          .map(
            (grp) => `
              <div class="rehab-group-block">
                <h3>${esc(grp.label)}</h3>
                <ul>${(grp.items || []).map((li) => `<li>${esc(li)}</li>`).join("")}</ul>
              </div>`
          )
          .join("");

        return `
          <section class="rehab-phase-card" data-reveal="up">
            <div class="rehab-phase-header">
              <span class="rehab-phase-badge">${esc(ph.timeframe)}</span>
              <h2>${esc(ph.title)}</h2>
            </div>
            ${goalsHtml}
            ${groupsHtml}
          </section>`;
      })
      .join("");

    const faqsHtml =
      r.faqs && r.faqs.length
        ? `<section class="blog-faq-section" data-reveal="up">
             <h2>Frequently Asked Questions</h2>
             <div class="aeo-faq-list">
               ${r.faqs
                 .map(
                   (f, i) => `
                   <details class="aeo-faq-item" ${i === 0 ? "open" : ""}>
                     <summary class="aeo-faq-q">${esc(f.q)}</summary>
                     <div class="aeo-faq-a">${esc(f.a)}</div>
                   </details>`
                 )
                 .join("")}
             </div>
           </section>`
        : "";

    const relatedCond = r.relatedConditionId
      ? (DB.conditions || []).find((c) => c.id === r.relatedConditionId)
      : null;

    const otherProtocols = list
      .map((item, i) => ({ item, i }))
      .filter((x) => x.i !== idx)
      .slice(0, 3);
    const otherHtml = otherProtocols.length
      ? `<section class="blog-related-wrap" data-reveal="up">
           <h2 style="text-align:center; color:var(--navy); margin-bottom:24px;">Other Rehabilitation Protocols</h2>
           <div class="blogs-grid-wrap" style="margin:0 auto 48px;">
             ${otherProtocols
               .map(({ item, i }) => {
                 const href = routeFor("rehabDetail", item.id, DB);
                 return `
                   <article class="blog-card is-revealed">
                     <img src="${esc(assetUrl(item.image, bp))}" alt="${esc(item.title)}" loading="lazy" decoding="async" />
                     <div class="blog-card-body">
                       <div class="blog-card-meta">${esc(item.category)} &bull; ${esc(item.duration)}</div>
                       <h3><a href="${esc(href)}" onclick="return spaNav(event, 'rehabDetail', ${i})">${esc(item.title)}</a></h3>
                       <a href="${esc(href)}" class="blog-read-btn" onclick="return spaNav(event, 'rehabDetail', ${i})">View Protocol</a>
                     </div>
                   </article>`;
               })
               .join("")}
           </div>
         </section>`
      : "";

    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-runner.webp", bp))}')">
        <div class="subpage-banner-inner centered" data-reveal="up">
          <h1>${esc(r.title)}</h1>
          <div class="subpage-breadcrumb" style="justify-content: center">
            <a href="/" onclick="return spaNav(event, 'home')">Home</a>
            <span>&rsaquo;</span>
            <a href="/rehab/" onclick="return spaNav(event, 'rehab')">Rehab</a>
          </div>
        </div>
      </section>

      <article class="blog-article-container" data-reveal="up">
        <img src="${esc(assetUrl(r.image, bp))}" alt="${esc(r.title)}" class="blog-article-hero-img" decoding="async" />
        <div class="rehab-meta-actions">
          <div style="font-size: 13.5px; color: var(--teal); font-weight: 700;">
            ${esc(r.category)} &bull; Timeline: ${esc(r.duration)} &bull; Joint Clinic — Dr. Nithin
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            ${
              relatedCond
                ? `<a href="${esc(routeFor("condition", relatedCond.id, DB))}" class="rehab-cond-pill" onclick="return spaNav(event, 'condition', '${esc(relatedCond.id)}')">Procedure Info: ${esc(relatedCond.title)} &rarr;</a>`
                : ""
            }
            <button type="button" class="rehab-print-btn" onclick="window.print()">Print Protocol</button>
          </div>
        </div>
        <div class="blog-author-box">
          <strong>Clinical Rehabilitation Guideline By:</strong> ${esc(r.author || "Dr. Nithin Kumar Bejjanki, MRCS (UK), FRCS (Tr & Ortho)")} &bull; KIMS Hospital, Kondapur, Hyderabad. Progression must be guided by your orthopaedic surgeon and physiotherapist based on healing, pain, and clinical assessment.
        </div>
        <p style="font-size: 16.5px; font-weight: 500; color: #1e293b">${esc(r.overview || r.excerpt)}</p>
        ${generalHtml}
        <div class="rehab-phases-list">${phasesHtml}</div>
        ${faqsHtml}
        <div style="margin-top: 36px; display: flex; flex-wrap: wrap; gap: 12px">
          <a href="/rehab/" class="btn-teal-pill" onclick="return spaNav(event, 'rehab')">&larr; All Rehab Protocols</a>
          <button type="button" class="btn-hero-outline" style="color: var(--teal); border-color: var(--teal); background: #fff" onclick="openBookingModal('${esc(r.title)}')">
            Book Physio / Follow-Up at KIMS Kondapur
          </button>
        </div>
      </article>
      ${otherHtml}
    `;
  }

  function renderBlogsView(DB, options) {
    const bp = options && options.basePrefix;
    const blogs = DB.blogs || [];
    const cardsHtml = blogs
      .map((b, i) => {
        const href = routeFor("blog", b.id, DB);
        return `
          <article class="blog-card" data-reveal="up" style="--reveal-delay:${(i % 3) * 70}ms">
            <img src="${esc(assetUrl(b.image, bp))}" alt="${esc(b.title)}" loading="lazy" decoding="async" />
            <div class="blog-card-body">
              <div class="blog-card-meta">${esc(b.category)} &bull; ${esc(b.readTime)}</div>
              <h3><a href="${esc(href)}" onclick="return spaNav(event, 'blog', ${i})">${esc(b.title)}</a></h3>
              <p>${esc(b.excerpt)}</p>
              <a href="${esc(href)}" class="blog-read-btn" onclick="return spaNav(event, 'blog', ${i})">
                Read More
              </a>
            </div>
          </article>`;
      })
      .join("");

    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-blog.webp", bp))}')">
        <div class="subpage-banner-inner centered" data-reveal="up">
          <h1>Orthopaedic Blogs &amp; Patient Guides</h1>
          <div class="subpage-breadcrumb" style="justify-content: center">
            <a href="/" onclick="return spaNav(event, 'home')">Home</a>
            <span>&rsaquo;</span>
            <span>Blogs</span>
          </div>
        </div>
      </section>

      <section class="blogs-grid-wrap">${cardsHtml}</section>
    `;
  }

  function renderSingleBlogView(DB, blogParam, options) {
    const bp = options && options.basePrefix;
    const blogs = DB.blogs || [];
    let idx = 0;
    if (typeof blogParam === "string" && isNaN(Number(blogParam))) {
      idx = Math.max(0, blogs.findIndex((x) => x.id === blogParam));
    } else {
      idx = Math.max(0, Math.min(blogs.length - 1, Number(blogParam) || 0));
    }
    const b = blogs[idx] || blogs[0];

    const sectionsHtml = (b.sections || [])
      .map((sec) => {
        const paras = Array.isArray(sec.paragraphs)
          ? sec.paragraphs
          : sec.text
          ? [sec.text]
          : [];
        const parasHtml = paras.map((p) => `<p>${esc(p)}</p>`).join("");
        const bulletsHtml =
          sec.bullets && sec.bullets.length
            ? `<ul>${sec.bullets.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`
            : "";
        return `
          <div data-reveal="up">
            <h2>${esc(sec.heading)}</h2>
            ${parasHtml}
            ${bulletsHtml}
          </div>`;
      })
      .join("");

    const areasHtml =
      b.targetAreas && b.targetAreas.length
        ? `<div class="blog-areas-bar">
             <strong>Serving Hyderabad Patients From:</strong>
             ${b.targetAreas.map((a) => `<span class="seo-area-chip">${esc(a)}</span>`).join("")}
           </div>`
        : "";

    const faqsHtml =
      b.faqs && b.faqs.length
        ? `<section class="blog-faq-section" data-reveal="up">
             <h2>Frequently Asked Questions</h2>
             <div class="aeo-faq-list">
               ${b.faqs
                 .map(
                   (f, i) => `
                   <details class="aeo-faq-item" ${i === 0 ? "open" : ""}>
                     <summary class="aeo-faq-q">${esc(f.q)}</summary>
                     <div class="aeo-faq-a">${esc(f.a)}</div>
                   </details>`
                 )
                 .join("")}
             </div>
           </section>`
        : "";

    const related = blogs
      .map((item, i) => ({ item, i }))
      .filter((x) => x.i !== idx)
      .slice(0, 3);
    const relatedHtml = related.length
      ? `<section class="blog-related-wrap" data-reveal="up">
           <h2 style="text-align:center; color:var(--navy); margin-bottom:24px;">Related Patient Guides</h2>
           <div class="blogs-grid-wrap" style="margin:0 auto 48px;">
             ${related
               .map(({ item, i }) => {
                 const href = routeFor("blog", item.id, DB);
                 return `
                   <article class="blog-card is-revealed">
                     <img src="${esc(assetUrl(item.image, bp))}" alt="${esc(item.title)}" loading="lazy" decoding="async" />
                     <div class="blog-card-body">
                       <div class="blog-card-meta">${esc(item.category)} &bull; ${esc(item.readTime)}</div>
                       <h3><a href="${esc(href)}" onclick="return spaNav(event, 'blog', ${i})">${esc(item.title)}</a></h3>
                       <a href="${esc(href)}" class="blog-read-btn" onclick="return spaNav(event, 'blog', ${i})">Read More</a>
                     </div>
                   </article>`;
               })
               .join("")}
           </div>
         </section>`
      : "";

    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-blog.webp", bp))}')">
        <div class="subpage-banner-inner centered" data-reveal="up">
          <h1>${esc(b.title)}</h1>
          <div class="subpage-breadcrumb" style="justify-content: center">
            <a href="/" onclick="return spaNav(event, 'home')">Home</a>
            <span>&rsaquo;</span>
            <a href="/blogs/" onclick="return spaNav(event, 'blogs')">Blogs</a>
          </div>
        </div>
      </section>

      <article class="blog-article-container" data-reveal="up">
        <img src="${esc(assetUrl(b.image, bp))}" alt="${esc(b.title)}" class="blog-article-hero-img" decoding="async" />
        <div style="font-size: 13.5px; color: var(--teal); font-weight: 700; margin-bottom: 12px">
          ${esc(b.category)} &bull; ${esc(b.date)} &bull; ${esc(b.readTime)}
        </div>
        <div class="blog-author-box">
          <strong>Medically Authored &amp; Reviewed By:</strong> ${esc(b.author || "Dr. Nithin Kumar Bejjanki, MRCS (UK), FRCS (Tr & Ortho)")} &bull; Consultant Orthopaedic, Arthroscopy &amp; Sports Injury Surgeon, KIMS Hospital, Kondapur, Hyderabad
        </div>
        <p style="font-size: 17px; font-weight: 500; color: #1e293b">${esc(b.excerpt)}</p>
        ${sectionsHtml}
        ${areasHtml}
        ${faqsHtml}
        <div style="margin-top: 36px; display: flex; flex-wrap: wrap; gap: 12px">
          <a href="/blogs/" class="btn-teal-pill" onclick="return spaNav(event, 'blogs')">&larr; Back to All Blogs</a>
          <button type="button" class="btn-hero-outline" style="color: var(--teal); border-color: var(--teal); background: #fff" onclick="openBookingModal('${esc(b.title)}')">
            Book Consultation at KIMS Kondapur
          </button>
        </div>
      </article>
      ${relatedHtml}
    `;
  }

  function renderGalleryView(DB, activeFilter, options) {
    const bp = options && options.basePrefix;
    const filter = activeFilter || "All";
    const gallery = DB.gallery || [];
    const categories = ["All", ...new Set(gallery.map((g) => g.category))];
    const filtered = gallery.filter((g) => filter === "All" || g.category === filter);

    const pillsHtml = categories
      .map(
        (cat) => `
          <button
            type="button"
            class="filter-pill-btn ${filter === cat ? "active" : ""}"
            onclick="setGalleryFilter('${esc(cat)}')"
          >
            ${esc(cat)}
          </button>`
      )
      .join("");

    const photosHtml = filtered
      .map(
        (g, idx) => `
          <div class="gallery-photo-card ${g.category === "Hospital Facilities" ? "is-facility" : ""}" data-reveal="scale" style="--reveal-delay:${(idx % 3) * 55}ms" onclick="openLightboxModal(${idx})">
            <img src="${esc(assetUrl(g.image, bp))}" alt="${esc(g.title)}" loading="lazy" decoding="async" />
            <div class="gallery-photo-overlay">
              <strong>${esc(g.title)}</strong>
              <span>${esc(g.caption)}</span>
            </div>
          </div>`
      )
      .join("");

    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-spine.webp", bp))}')">
        <div class="subpage-banner-inner centered" data-reveal="up">
          <h1>Gallery</h1>
          <div class="subpage-breadcrumb" style="justify-content: center">
            <a href="/" onclick="return spaNav(event, 'home')">Home</a>
            <span>&rsaquo;</span>
            <span>Gallery</span>
          </div>
        </div>
      </section>

      <div class="conditions-controls-bar" data-reveal="up">
        <div class="condition-filter-pills">${pillsHtml}</div>
        <a href="/videos/" class="btn-book-nav" onclick="return spaNav(event, 'videos')">
          Watch Clinical Videos &rarr;
        </a>
      </div>

      <section class="gallery-page-grid">${photosHtml}</section>
    `;
  }

  function renderVideosView(DB, options) {
    const bp = options && options.basePrefix;
    const videosHtml = (DB.videos || [])
      .map(
        (v, idx) => `
          <article class="video-item-card" data-reveal="up" style="--reveal-delay:${(idx % 3) * 65}ms" onclick="openVideoModal('${esc(v.id)}')">
            <div class="video-thumb-wrap">
              <img src="${esc(assetUrl(v.thumbnail, bp))}" alt="${esc(v.title)}" loading="lazy" decoding="async" />
              <div class="video-play-circle">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="8 5 19 12 8 19 8 5" />
                </svg>
              </div>
              <span class="video-duration-tag">${esc(v.duration)}</span>
            </div>
            <div class="video-card-info">
              <div style="font-size: 12px; color: var(--teal); font-weight: 700; margin-bottom: 4px">
                ${esc(v.category)}
              </div>
              <h3>${esc(v.title)}</h3>
              <p>${esc(v.description)}</p>
            </div>
          </article>`
      )
      .join("");

    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-spine.webp", bp))}')">
        <div class="subpage-banner-inner centered" data-reveal="up">
          <h1>Gallery Videos</h1>
          <div class="subpage-breadcrumb" style="justify-content: center">
            <a href="/" onclick="return spaNav(event, 'home')">Home</a>
            <span>&rsaquo;</span>
            <a href="/gallery/" onclick="return spaNav(event, 'gallery')">Gallery</a>
            <span>&rsaquo;</span>
            <span>Videos</span>
          </div>
        </div>
      </section>

      <section class="videos-grid-wrap">${videosHtml}</section>
    `;
  }

  function renderContactView(DB, options) {
    const bp = options && options.basePrefix;
    return `
      <section class="subpage-banner" style="background-image: url('${esc(assetUrl("assets/images/banner-spine.webp", bp))}')">
        <div class="subpage-banner-inner centered" data-reveal="up">
          <h1>Contact Us</h1>
          <div class="subpage-breadcrumb" style="justify-content: center">
            <a href="/" onclick="return spaNav(event, 'home')">Home</a>
            <span>&rsaquo;</span>
            <span>Contact Us</span>
          </div>
        </div>
      </section>

      <section class="contact-cards-wrap" data-reveal="up">
        <div class="contact-info-box">
          <div class="contact-icon-square">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <h3>Our Address</h3>
          <p>KIMS Hospital, Kondapur, Hyderabad, Telangana 500084</p>
        </div>

        <div class="contact-info-box">
          <div class="contact-icon-square">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z" />
            </svg>
          </div>
          <h3>Our Phone</h3>
          <a href="tel:+917207171115">+91-7207171115</a>
        </div>

        <div class="contact-info-box">
          <div class="contact-icon-square">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </div>
          <h3>Our Email</h3>
          <a href="mailto:nithindoc@gmail.com">nithindoc@gmail.com</a>
        </div>
      </section>

      <section style="padding: 0 20px">
        <div class="contact-form-section">
          <h2>Send Us a Message</h2>
          <form class="contact-form-grid" onsubmit="submitContactForm(event)">
            <input type="text" id="cfName" class="form-field" placeholder="Name *" required />
            <input type="email" id="cfEmail" class="form-field" placeholder="Email Address *" required />
            <input type="tel" id="cfPhone" class="form-field" placeholder="Phone Number *" required />
            <input type="text" id="cfSubject" class="form-field" placeholder="Subject" />
            <textarea id="cfMessage" class="form-field form-full" rows="4" placeholder="Your Message *" required></textarea>
            <div class="form-full" style="text-align: center">
              <button type="submit" class="btn-teal-pill">Send Message Now</button>
            </div>
          </form>
          <div id="cfFeedback" style="display: none; margin-top: 16px; text-align: center; font-weight: 600; color: var(--teal)"></div>
        </div>
      </section>

      ${renderHospitalHighlightHtml(bp)}

      ${renderMapHtml(DB)}
    `;
  }

  return {
    esc,
    assetUrl,
    absoluteAssetUrl,
    getSiteUrl,
    getBlogSlug,
    getRehabSlug,
    routeFor,
    parseConditionFaqs,
    getPageSeoMeta,
    renderMegaMenuColsHtml,
    renderRehabDropdownHtml,
    renderMobileDrawerLinksHtml,
    renderStatsBarHtml,
    renderHospitalHighlightHtml,
    renderTestimonialsHtml,
    renderConditionCardsHtml,
    renderHomeView,
    renderAboutView,
    renderConditionsView,
    renderConditionDetailView,
    renderRehabView,
    renderSingleRehabView,
    renderBlogsView,
    renderSingleBlogView,
    renderGalleryView,
    renderVideosView,
    renderContactView
  };
});
