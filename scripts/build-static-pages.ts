// Builds open, indexable HTML pages for every grammar rule into dist/grammar/,
// plus dist/sitemap.xml. Run after `vite build`:
//   node --experimental-strip-types scripts/build-grammar-pages.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RULES, LEVELS, CATEGORY_ORDER, type Rule, type Level } from "../src/data/rules.ts";
import { SEO } from "../src/data/seo.ts";
import { FAQ } from "../src/data/faq.ts";
import { CLASSICS, classicExample, type Classic } from "../src/data/classics.ts";
import { FALSE_FRIENDS } from "../src/data/falseFriends.ts";
import { readFileSync } from "node:fs";

const SITE = "https://frenchlion.app";
const OUT = "dist";
const today = new Date().toISOString().slice(0, 10);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** The answer part of a description, without the closing "examples and free exercises" line. */
const summary = (d: string) => d.replace(/\s*(Rule, |Clear rule, |Table, |Full table, |Examples|With examples|Endings|Key forms|Common verbs|The full list|The most common)[^.]*exercises\.$/, "").replace(/\s*Free exercises\.$/, "");
const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)) + "…");
const levelName = (l: Level) => LEVELS.find((x) => x.id === l)!.name;

const MENU: [string, string][] = [["/grammar/", "Grammar A1–B2"], ["/read/", "Classics"], ["/read-french-aloud/", "Read aloud"], ["/free-french-books/", "Free books"], ["/french-homework-help/", "Homework help"], ["/french-false-friends/", "False friends"], ["/", "Open the app"]];

const CSS = `
:root{--scarlet:#a4161a;--soft:#f6e3e1;--brass:#c39a4e;--bg:#f8f5f2;--card:#fff;--line:#e8e2dc;--text:#2b1d18;--muted:#6b5850;--on:#fff3e6}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--text);font-family:Montserrat,system-ui,-apple-system,sans-serif;line-height:1.55}
main{max-width:680px;margin:0 auto;padding:28px 22px 64px}
header{display:flex;align-items:center;gap:10px;margin-bottom:12px}
nav.menu{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:24px}nav.menu a{font-size:14px;font-weight:600;text-decoration:none;color:var(--text);background:var(--card);border:1px solid var(--line);padding:6px 12px;border-radius:99px}nav.menu a[aria-current]{background:var(--scarlet);border-color:var(--scarlet);color:var(--on)}header a{display:flex;align-items:center;gap:10px;color:var(--text);text-decoration:none;font-weight:700}
header img{width:36px;height:36px}
nav.crumbs{font-size:14px;color:var(--muted);margin-bottom:6px}nav.crumbs a{color:var(--muted)}
h1{font-size:30px;line-height:1.2;margin:4px 0 8px}h2{font-size:20px;margin:28px 0 10px}
.tag{display:inline-block;font-size:13px;font-weight:600;padding:3px 10px;border-radius:99px;background:var(--soft);color:var(--scarlet);margin-right:6px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 18px;margin:12px 0}
table{width:100%;border-collapse:collapse}.ffi{padding:12px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.ffi:last-child{border-bottom:0}.ffi .w{font-size:19px;display:block;margin-bottom:2px}.ffi .ex{margin:2px 0 4px;color:var(--muted)}.ff .yes{color:#3e6b2c;font-weight:600}.ff .no{color:var(--scarlet);font-weight:600}.ff .no s{text-decoration-thickness:1.5px}td{padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top}tr:last-child td{border-bottom:0}
td:first-child{color:var(--muted);width:42%}tr.hl td:last-child{color:var(--scarlet);font-weight:600}
.ex{margin:0 0 12px}.ex:last-child{margin:0}.ex .fr{font-weight:600}.ex .en{color:var(--muted)}
.cta{display:block;text-align:center;background:var(--scarlet);color:var(--on);text-decoration:none;font-weight:700;padding:15px 18px;border-radius:16px;margin:28px 0 8px}
.small{font-size:14px;color:var(--muted)}a{color:var(--scarlet)}
.pager{display:flex;justify-content:space-between;gap:12px;margin-top:28px;font-size:15px}
ul.rules{list-style:none;padding:0;margin:0}ul.rules li{padding:10px 0;border-bottom:1px solid var(--line)}ul.rules li:last-child{border:0}
ul.rules a{font-weight:600;text-decoration:none}ul.rules span{color:var(--muted);font-size:14px;margin-left:6px}
.lead{background:var(--soft);border-radius:14px;padding:12px 14px;margin:14px 0}
.poem .line{padding:10px 0;border-bottom:1px solid var(--line)}.poem .line:last-child{border:0}.poem .fr{margin:0;font-weight:600}.poem .en{margin:2px 0 0;color:var(--muted)}.poem .note{margin:6px 0 0;font-size:14px}mark{background:none;color:var(--scarlet);font-weight:700}
.extras-head{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;margin:34px 0 16px}.extras-head::before,.extras-head::after{content:"";flex:1;height:1px;background:var(--line)}
.xlabel{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 6px}.xlabel.brass{color:#8a6a2c}
.quote{margin:0 0 22px;padding:14px 16px 12px;background:#f4ecdc;border-left:3px solid var(--brass);border-radius:4px 14px 14px 4px}
.quote blockquote{margin:0 0 6px;font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:18px;line-height:1.45}.quote-en{margin:0 0 6px;font-size:14px;color:var(--muted)}.quote-note{margin:0 0 6px;font-size:14px}.quote-foot{margin:0;font-size:13px;color:var(--muted)}
.faq{margin-top:18px}.faq details{border-top:1px solid var(--line)}.faq details:last-child{border-bottom:1px solid var(--line)}.faq summary{list-style:none;cursor:pointer;padding:12px 28px 12px 0;position:relative;font-weight:600}.faq summary::-webkit-details-marker{display:none}.faq summary::after{content:"+";position:absolute;right:4px;top:9px;font-size:20px;font-weight:400;color:var(--muted)}.faq details[open] summary::after{content:"–"}.faq details p{margin:0 0 12px;font-size:15px}
footer{margin-top:40px;font-size:13px;color:var(--muted)}
ol.steps{margin:0;padding-left:22px}ol.steps li{padding:8px 0}ul.plain{margin:0;padding-left:18px}ul.plain li{padding:6px 0}
`;

function page(opts: { path: string; title: string; description: string; body: string; jsonld: object[] }) {
  const url = SITE + opts.path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(opts.title)}</title>
<meta name="description" content="${esc(opts.description)}" />
<link rel="canonical" href="${url}" />
<link rel="icon" href="/icon.svg" type="image/svg+xml" />
<link rel="icon" href="/favicon-48.png" sizes="48x48" />
<link rel="icon" href="/favicon-96.png" sizes="96x96" />
<link rel="shortcut icon" href="/favicon.ico" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<meta name="theme-color" content="#A4161A" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="French Lion" />
<meta property="og:title" content="${esc(opts.title)}" />
<meta property="og:description" content="${esc(opts.description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/og-image.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
${opts.jsonld.map((j: any) => `<script type="application/ld+json">${JSON.stringify(j["@type"] === "BreadcrumbList" || j["@type"] === "FAQPage" ? j : { ...j, image: `${SITE}/og-image.png` })}</script>`).join("\n")}
<style>${CSS}</style>
<script>(function(){try{if(sessionStorage.getItem("fl_first_touch"))return;var u=new URL(location.href),r="";try{r=document.referrer?new URL(document.referrer).hostname:""}catch(e){}if(r===location.hostname)r="";var h=r.replace(/^www\\./,""),s="(direct)",m="";if(h){s=h;m="referral";[["instagram","instagram","social"],["facebook","facebook","social"],["google.","google","organic"],["bing.","bing","organic"],["yandex","yandex","organic"],["duckduckgo","duckduckgo","organic"],["chatgpt","chatgpt","ai"],["openai","chatgpt","ai"],["perplexity","perplexity","ai"],["claude.ai","claude","ai"],["reddit","reddit","social"]].some(function(x){if(h.indexOf(x[0])>=0){s=x[1];m=x[2];return true}})}var q=u.searchParams;sessionStorage.setItem("fl_first_touch",JSON.stringify({source:q.get("utm_source")||s,medium:q.get("utm_medium")||m,campaign:q.get("utm_campaign")||"",referrer_host:r,landing_path:u.pathname,device:/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?"mobile":"desktop"}))}catch(e){}})();</script>
</head>
<body>
<main>
<header><a href="/"><img src="/icon.svg" alt="" />French Lion</a></header>
<nav class="menu" aria-label="Main">${MENU.map(([href, label]) => `<a href="${href}"${opts.path.startsWith(href) && href !== "/" ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
${opts.body}
<footer>French Lion is a free app to practice French: read texts aloud, translate and retell them, and drill grammar from A1 to B2. No ads. <a href="/">Open the app</a> · <a href="/read-french-aloud/">Read aloud</a> · <a href="/free-french-books/">Free books</a> · <a href="/grammar/">Grammar rules</a> · <a href="/french-homework-help/">Homework help</a> · <a href="mailto:hello@frenchlion.app">hello@frenchlion.app</a></footer>
</main>
</body>
</html>
`;
}

function rulePage(r: Rule, prev?: Rule, next?: Rule) {
  const path = `/grammar/${r.id}/`;
  const seo = SEO[r.id];
  const title = seo?.title ?? `${r.title} in French (${r.short}) · ${r.level}`;
  const description = seo?.desc ?? clip(`${r.level} French grammar: ${r.title.toLowerCase()} (${r.short}). ${r.explain[0]}`, 155);
  const table = r.table
    ? `<h2>At a glance</h2><div class="card"><table>${r.table.map(([a, b, hl]) => `<tr${hl ? ' class="hl"' : ""}><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table></div>`
    : "";
  const body = `
<nav class="crumbs"><a href="/grammar/">French grammar</a> › ${r.level} ${esc(levelName(r.level))}</nav>
<h1>${esc(r.title)} <span style="color:var(--muted);font-weight:500">· ${esc(r.short)}</span></h1>
<p><span class="tag">${r.level}</span><span class="tag">${esc(r.category)}</span></p>
<p class="lead"><b>In short:</b> ${esc(summary(description))}</p>
<h2>The rule</h2>
${r.explain.map((p) => `<p>${esc(p)}</p>`).join("\n")}
${table}
<h2>Examples</h2>
<div class="card">${r.examples.map(([fr, en]) => `<p class="ex" lang="fr"><span class="fr">${esc(fr)}</span><br /><span class="en" lang="en">${esc(en)}</span></p>`).join("")}</div>
<a class="cta" href="/#/grammar/${r.id}">Practice ${esc(r.title.toLowerCase())} with free exercises</a>
<p class="small" style="text-align:center">Endless exercises in the French Lion app. You need a free account: no ads, no subscription. Works on iPhone, Android and computers.</p>
${classicExample(r.id) || FAQ[r.id] ? `<div class="extras-head"><span>Go further</span></div>` : ""}
${realFrench(r.id)}
${FAQ[r.id] ? `<section class="faq"><h2 class="xlabel">Common questions</h2>${FAQ[r.id].map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>` : ""}
<div class="pager"><span>${prev ? `← <a href="/grammar/${prev.id}/">${esc(prev.title)}</a>` : ""}</span><span>${next ? `<a href="/grammar/${next.id}/">${esc(next.title)}</a> →` : ""}</span></div>`;
  const jsonld = [
    {
      "@context": "https://schema.org", "@type": "LearningResource", name: `${r.title} in French`, description,
      url: SITE + path, inLanguage: "en", educationalLevel: `CEFR ${r.level}`, learningResourceType: "Grammar rule with examples and exercises",
      teaches: `French grammar: ${r.title}`, isAccessibleForFree: true,
      provider: { "@type": "Organization", name: "French Lion", url: SITE + "/" },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "French grammar", item: SITE + "/grammar/" },
        { "@type": "ListItem", position: 2, name: r.title, item: SITE + path },
      ],
    },
    ...(FAQ[r.id]
      ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ[r.id].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }]
      : []),
  ];
  return page({ path, title, description, body, jsonld });
}

function hubPage() {
  const sections = LEVELS.map((lv) => {
    const rules = RULES.filter((r) => r.level === lv.id).sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));
    return `<h2>${lv.id} · ${esc(lv.name)}</h2><div class="card"><ul class="rules">${rules.map((r) => `<li><a href="/grammar/${r.id}/">${esc(r.title)}</a><span>${esc(r.short)}</span></li>`).join("")}</ul></div>`;
  }).join("\n");
  const body = `
<h1>French grammar from A1 to B2</h1>
<p>${RULES.length} French grammar rules explained in plain English, each with a summary table and examples: articles, passé composé and imparfait, the subjunctive, pronouns, si clauses and more. Practice every rule with endless free exercises in the French Lion app.</p>
${sections}
<a class="cta" href="/">Practice French grammar for free</a>`;
  return page({
    path: "/grammar/",
    title: `French grammar A1–B2: all ${RULES.length} rules explained, with exercises`,
    description: `All ${RULES.length} French grammar rules A1–B2 in plain English, with tables and examples: passé composé, subjonctif, pronouns and more.`,
    body,
    jsonld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "French grammar from A1 to B2", url: SITE + "/grammar/" }],
  });
}

// ───────── Feature pages ─────────
const SIGNUP = `<a class="cta" href="/#/signup">Create a free account</a>
<p class="small" style="text-align:center">Free, no ads, no subscription. An account keeps your texts, words and progress in sync. Already have one? <a href="/">Log in</a></p>`;

const steps = (items: [string, string][]) =>
  `<div class="card"><ol class="steps">${items.map(([h, p]) => `<li><b>${h}</b><br />${p}</li>`).join("")}</ol></div>`;

function readAloudPage() {
  const path = "/read-french-aloud/";
  const title = "Read French aloud and get a pronunciation score · French Lion";
  const description = "Read any French text out loud and see which words came out right. Tap a word for its IPA, then translate and retell the text by voice. Free app, no ads.";
  const body = `
<nav class="crumbs"><a href="/">French Lion</a> › Read aloud</nav>
<h1>Practice French pronunciation by reading aloud</h1>
<p>Reading out loud is one of the simplest ways to train your mouth and your ear at the same time. French Lion listens while you read a French text and shows you which words came through clearly and which ones need another try.</p>
<h2>How it works</h2>
${steps([
    ["Pick a text", "Choose a free classic from Wikisource, or add your own: a photo of a book page, a screenshot, a link to an article or plain pasted text."],
    ["Read it out loud", "The text is split into short passages. Tap the mic and read. You get a reading accuracy score, and the words that weren’t recognised are highlighted."],
    ["Check the sound of a word", "Tap any word to see its pronunciation in IPA and its meaning in English, then save it to your words."],
    ["Translate and retell", "Say the translation in English, then retell the passage in your own French words. The retelling is checked for meaning, key words and grammar."],
    ["Review your words", "Saved words come back in short reviews, with their IPA, so they stick."],
  ])}
<h2>Good to know</h2>
<ul>
<li>The score comes from your device’s speech recognition, which turns your speech into text. It’s a practical guide, not a phonetics exam. Recordings are never stored.</li>
<li>Works in Safari and Chrome on iPhone, Android and computers. Use a quiet room and hold the phone close.</li>
<li>Photos of book pages are recognised on your device and never uploaded.</li>
</ul>
<h2>What else is inside</h2>
<p><a href="/grammar/">63 grammar rules from A1 to B2</a> with endless exercises, a noun gender checker (le or la for 17,000 nouns), every verb in every tense, and a daily streak with your lion.</p>
${SIGNUP}`;
  return page({
    path, title, description, body,
    jsonld: [{
      "@context": "https://schema.org", "@type": "WebPage", name: "Practice French pronunciation by reading aloud", url: SITE + path, description,
      publisher: { "@type": "Organization", name: "French Lion", url: SITE + "/", logo: `${SITE}/icon-512.png` },
    }],
  });
}

function freeBooksPage() {
  const path = "/free-french-books/";
  const title = "Free French books to read aloud: public-domain classics · French Lion";
  const description = "Read free public-domain French books out loud: Hugo, Dumas, Maupassant, Verne, La Fontaine and more from Wikisource, split into short passages for practice.";
  const body = `
<nav class="crumbs"><a href="/">French Lion</a> › Free books</nav>
<h1>Free French books to read aloud</h1>
<p>Every text in French Lion’s library comes from open sources: books whose copyright has expired and that anyone can read, share and learn from. You search the library inside the app, pick a book, and it is split into chapters and short passages that you read out loud.</p>
<h2>Where the texts come from</h2>
<div class="card"><ul class="plain">
<li><b><a href="https://fr.wikisource.org" rel="noopener">Wikisource</a></b> · the free library of the Wikimedia community, with tens of thousands of French texts in the public domain. Available now.</li>
<li><b><a href="https://www.gutenberg.org" rel="noopener">Project Gutenberg</a></b> · one of the oldest free e-book libraries. Connected when its site is online.</li>
<li><b><a href="https://gallica.bnf.fr" rel="noopener">Gallica</a></b> · the digital library of the Bibliothèque nationale de France. Coming soon; for now, take screenshots of its pages and add them as photos.</li>
</ul></div>
<h2>Ideas to start with</h2>
<ul>
<li><b>What French children learn at school:</b> the fables of Jean de La Fontaine, short poems every French person knows by heart. Two of them are ready in the app, and you can <a href="/read/">read them here with an English translation</a>. A first taste of French culture, in 17th-century verse.</li>
<li><b>Fairy tales:</b> Charles Perrault.</li>
<li><b>Short stories:</b> Guy de Maupassant, Alphonse Daudet’s <i lang="fr">Lettres de mon moulin</i>.</li>
<li><b>Adventure:</b> Jules Verne, Alexandre Dumas.</li>
<li><b>The big classics:</b> Victor Hugo, Émile Zola, Gustave Flaubert.</li>
</ul>
<p>Prefer something modern? Add your own text: a photo of a page from a book you own, a screenshot, a link to an article, or pasted text. Your texts stay private to your account.</p>
<h2>Then practice with it</h2>
<p>Read each passage out loud and get a score, tap any word for its <a href="/read-french-aloud/">pronunciation in IPA</a> and meaning, translate and retell it by voice, and drill the <a href="/grammar/">grammar</a> you meet along the way.</p>
${SIGNUP}`;
  return page({
    path, title, description, body,
    jsonld: [{ "@context": "https://schema.org", "@type": "WebPage", name: "Free French books to read aloud", url: SITE + path, description, isAccessibleForFree: true }],
  });
}


// ───────── Classics: open pages with translation and grammar ─────────
const ruleTitle = (id: string) => RULES.find((r) => r.id === id)?.title ?? id;
const hl = (text: string, parts: string[]) => {
  let out = esc(text);
  for (const p of parts) out = out.replace(esc(p), `<mark>${esc(p)}</mark>`);
  return out;
};
const readCta = (c: Classic) => `<a class="cta" href="/#/start/${c.slug}">Read ${esc(c.title)} aloud in French Lion</a>
<p class="small" style="text-align:center">Free account, no ads. Read it line by line, get a reading score, then translate and retell it by voice.</p>`;

/** "In real French" on a rule page: a line from a classic that uses the rule. */
function realFrench(ruleId: string) {
  const ex = classicExample(ruleId);
  if (!ex) return "";
  const { classic: c, line, note } = ex;
  return `<figure class="quote"><figcaption class="xlabel brass">In real French</figcaption>
<blockquote lang="fr">${hl(line.fr, [note.match])}</blockquote>
<p class="quote-en">${esc(line.en)}</p>
<p class="quote-note">${esc(note.text)}</p>
<p class="quote-foot">${esc(c.author)}, <i lang="fr">${esc(c.title)}</i>, ${c.year} · <a href="/read/${c.slug}/">Read the whole fable with a translation →</a></p></figure>`;
}

// IPA for the words to know, from the same dictionary the app uses.
const ipaCache: Record<string, Record<string, string>> = {};
function ipaWord(w: string): string | null {
  const k = (w.toLowerCase().replace(/œ/g, "o").replace(/æ/g, "a").normalize("NFD").replace(/[^a-z]/g, "") + "__").slice(0, 2);
  try {
    ipaCache[k] ??= JSON.parse(readFileSync(join("public", "ipa", `${k}.json`), "utf8"));
  } catch {
    return null;
  }
  const v = ipaCache[k][w.toLowerCase()];
  return v ? v.split(",")[0].replace(/ʼ/g, "").trim() : null;
}
function ipaPhrase(phrase: string): string | null {
  const first = phrase.split(",")[0].trim().replace(/^(le|la|les|un|une) /, "").replace(/^l’/, "");
  const parts = first.split(/\s+/).map(ipaWord);
  return parts.every(Boolean) ? parts.join(" ") : null;
}

function classicPage(c: Classic) {
  const path = `/read/${c.slug}/`;
  const title = `${c.title}: French text, English translation and grammar`;
  const description = clip(`${c.title} by ${c.author} (${c.year}), line by line with an English translation, grammar notes and the words to know. Then read it aloud.`, 155);
  const rules = [...new Set(c.lines.flatMap((l) => (l.notes ?? []).map((n) => n.rule).filter(Boolean) as string[]))];
  const body = `
<nav class="crumbs"><a href="/read/">Classic French texts</a> › ${esc(c.author)}</nav>
<h1 lang="fr">${esc(c.title)}</h1>
<p><span class="tag">${esc(c.author)}, ${c.year}</span><span class="tag">${esc(c.level)}</span></p>
<p>${esc(c.intro)}</p>
<p class="small">Highlighted words have a grammar note under the line. The English translation is ours and stays close to the French.</p>
<h2>The text, line by line</h2>
<div class="card poem">${c.lines
    .map(
      (l) => `<div class="line"><p class="fr" lang="fr">${hl(l.fr, (l.notes ?? []).map((n) => n.match))}</p><p class="en">${esc(l.en)}</p>${(l.notes ?? [])
        .map((n) => `<p class="note"><b lang="fr">${esc(n.match)}</b>: ${esc(n.text)}${n.rule ? ` <a href="/grammar/${n.rule}/">${esc(ruleTitle(n.rule))} →</a>` : ""}</p>`)
        .join("")}</div>`,
    )
    .join("")}</div>
<h2>Words to know</h2>
<div class="card"><table>${c.words
    .map(([w, m]) => {
      const ipa = ipaPhrase(w);
      return `<tr><td lang="fr"><b>${esc(w)}</b>${ipa ? `<br /><span class="small">/${esc(ipa)}/</span>` : ""}</td><td>${esc(m)}</td></tr>`;
    })
    .join("")}</table></div>
<h2>The moral</h2>
<p>${esc(c.moral)}</p>
<h2>Grammar in this fable</h2>
<div class="card"><ul class="rules">${rules.map((id) => `<li><a href="/grammar/${id}/">${esc(ruleTitle(id))}</a></li>`).join("")}</ul></div>
${readCta(c)}`;
  return page({
    path,
    title,
    description,
    body,
    jsonld: [
      {
        "@context": "https://schema.org", "@type": "CreativeWork", name: c.title, inLanguage: "fr", datePublished: String(c.year),
        author: { "@type": "Person", name: c.author }, isAccessibleForFree: true, url: SITE + path, description,
        workTranslation: { "@type": "CreativeWork", inLanguage: "en", name: `${c.title} (English translation)` },
      },
      {
        "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Classic French texts", item: SITE + "/read/" },
          { "@type": "ListItem", position: 2, name: c.title, item: SITE + path },
        ],
      },
    ],
  });
}

function classicsHub() {
  const body = `
<h1>Classic French texts to read aloud</h1>
<p>Short classics that every French person knows, with the French text, an English translation line by line, grammar notes linked to the rules, and the words to know. Read them here, then read them aloud in the app.</p>
<div class="card"><ul class="rules">${CLASSICS.map((c) => `<li><a href="/read/${c.slug}/" lang="fr">${esc(c.title)}</a><span>${esc(c.author)}, ${c.year} · ${esc(c.level)}</span></li>`).join("")}</ul></div>
<p>More texts are free in the app’s library, from <a href="/free-french-books/">Wikisource and Project Gutenberg</a>.</p>
<a class="cta" href="/#/signup">Create a free account</a>`;
  return page({
    path: "/read/",
    title: "Classic French texts with English translation and grammar",
    description: "French classics every French person knows, with the text, an English translation line by line, grammar notes and the words to know. Free.",
    body,
    jsonld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Classic French texts to read aloud", url: SITE + "/read/" }],
  });
}


function homeworkPage() {
  const path = "/french-homework-help/";
  const title = "French homework help: check genders, verbs and grammar for free";
  const description = "Do your French homework with more confidence: check if a noun is le or la, conjugate any verb, translate English ↔ French and review the grammar rule. Free.";
  const faq: [string, string][] = [
    ["How can I check if a French noun is masculine or feminine?", "Type the noun in Check › Gender of nouns. You get le or la, the meaning, and why: the ending, or the exception it belongs to. It covers about 17,000 nouns."],
    ["How do I check a verb conjugation for my homework?", "Type the verb in Check › Conjugation of verbs to see every tense: présent, passé composé, imparfait, futur, conditionnel, subjonctif, and more."],
    ["Can I translate from English to French?", "Yes. In Check › Translate, switch between English → French and French → English. The French words in the result come with their gender, so you can check le or la right away."],
    ["Is it cheating?", "No more than a dictionary. French Lion shows you the rule behind each answer, so you understand your mistake and remember it next time."],
    ["Is French Lion free?", "Yes: free, no ads, no subscription. You need a free account to use the app; the grammar rules on this site are open to everyone."],
  ];
  const body = `
<nav class="crumbs"><a href="/">French Lion</a> › Homework help</nav>
<h1>Do your French homework with confidence</h1>
<p class="lead"><b>In short:</b> before you hand it in, check the gender of every noun, the conjugation of every verb and the grammar rule behind the exercise, all in one free app.</p>
<p>French Lion was made by a learner doing her own homework for her French teacher. Instead of jumping between a dictionary, a conjugation site and a translator, everything is in one place, and every answer comes with the rule.</p>
<h2>How to check your homework</h2>
${steps([
    ["Le or la? Check the gender", "In Check › Gender of nouns, type a noun: you get the article, the meaning and why it’s masculine or feminine."],
    ["Conjugate the verb", "In Check › Conjugation of verbs, type any verb, regular or irregular, and see it in every tense."],
    ["Translate a phrase, both ways", "In Check › Translate, go English → French or French → English. Words in the result show their gender."],
    ["Review the rule", "Your teacher gave you a rule? Open it in Grammar, read the table and examples, then practice it with endless exercises until it feels easy."],
    ["Save the words you missed", "Add new words to My words and review them later with their pronunciation and meaning."],
  ])}
<h2>Popular rules for homework</h2>
<div class="card"><ul class="rules">${["passe-aux", "imparfait-pc", "partitive", "y-en", "direct-pronouns", "subjonctif-use", "si-clauses", "tout"].map((id) => `<li><a href="/grammar/${id}/">${esc(ruleTitle(id))}</a></li>`).join("")}</ul></div>
<p><a href="/grammar/">See all 63 grammar rules from A1 to B2 →</a></p>
<section class="faq"><h2 class="xlabel">Common questions</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
${SIGNUP}`;
  return page({
    path, title, description, body,
    jsonld: [
      { "@context": "https://schema.org", "@type": "WebPage", name: "French homework help", url: SITE + path, description },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  });
}

function falseFriendsPage() {
  const path = "/french-false-friends/";
  const n = FALSE_FRIENDS.length;
  const title = `French false friends: ${n} words that don’t mean what you think`;
  const description = `Actuellement means currently, not actually. ${n} French–English false friends with the real meaning, the word you meant and an example. Free quiz.`;
  const faq: [string, string][] = [
    ["What are false friends in French?", "Faux amis are French words that look like English words but mean something else. Actuellement looks like actually but means currently; une librairie looks like library but is a bookshop."],
    ["What is the most common French false friend?", "Probably actuellement (currently, not actually) and assister à (to attend, not to assist). Both come up all the time in conversation and in exams like the DELF and TEF."],
    ["How do you say “actually” in French?", "En fait, or en réalité: « En fait, je ne suis pas d’accord. » Actuellement means at the moment."],
    ["How do I stop mixing them up?", "Learn each one with a short sentence, not as a single word, and test yourself until you pick the real meaning without thinking. The free quiz in French Lion does exactly that."],
  ];
  const body = `
<nav class="crumbs"><a href="/">French Lion</a> › False friends</nav>
<h1>French false friends: ${n} words that don’t mean what you think</h1>
<p class="lead"><b>In short:</b> faux amis look like English words but mean something else. <i>Actuellement</i> means currently, not actually. <i>Une librairie</i> is a bookshop, not a library. <i>Rester</i> means to stay, not to rest.</p>
<p>Below, each word has its real meaning, the English word it is often confused with and how to say that word in French, with a short example.</p>
<div class="card ff">${FALSE_FRIENDS.map((f) => `<div class="ffi"><b class="w">${esc(f.fr)}</b><div class="yes">✓ ${esc(f.means)}</div><div class="small ex">${esc(f.ex)} <i>${esc(f.exEn)}</i></div><div class="no">✗ not <s>${esc(f.not)}</s> <span class="small">(that’s ${esc(f.notFr)})</span></div></div>`).join("")}</div>
<h2>Practice them</h2>
<p>Reading the list helps, recognising the words without thinking takes practice. In the French Lion app, a quick quiz shows you a word and three meanings: the real one, the English trap and one more. Endless and free.</p>
<section class="faq"><h2 class="xlabel">Common questions</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
${SIGNUP}`;
  return page({
    path, title, description, body,
    jsonld: [
      { "@context": "https://schema.org", "@type": "LearningResource", name: "French false friends", url: SITE + path, description, inLanguage: ["fr", "en"], learningResourceType: "Vocabulary list", educationalLevel: "A2–B2", isAccessibleForFree: true, image: SITE + "/og-image.png" },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "French Lion", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: "False friends", item: SITE + path }] },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  });
}

// Same order as in the app: by level, then category.
const ordered = LEVELS.flatMap((lv) => RULES.filter((r) => r.level === lv.id).sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)));

mkdirSync(join(OUT, "grammar"), { recursive: true });
writeFileSync(join(OUT, "grammar", "index.html"), hubPage());
ordered.forEach((r, i) => {
  mkdirSync(join(OUT, "grammar", r.id), { recursive: true });
  writeFileSync(join(OUT, "grammar", r.id, "index.html"), rulePage(r, ordered[i - 1], ordered[i + 1]));
});

mkdirSync(join(OUT, "read"), { recursive: true });
writeFileSync(join(OUT, "read", "index.html"), classicsHub());
for (const c of CLASSICS) {
  mkdirSync(join(OUT, "read", c.slug), { recursive: true });
  writeFileSync(join(OUT, "read", c.slug, "index.html"), classicPage(c));
}

for (const [dir, html] of [["read-french-aloud", readAloudPage()], ["free-french-books", freeBooksPage()], ["french-homework-help", homeworkPage()], ["french-false-friends", falseFriendsPage()]]) {
  mkdirSync(join(OUT, dir), { recursive: true });
  writeFileSync(join(OUT, dir, "index.html"), html);
}

const urls = [
  { loc: "/", freq: "weekly", pri: "1.0" },
  { loc: "/read-french-aloud/", freq: "monthly", pri: "0.9" },
  { loc: "/french-homework-help/", freq: "monthly", pri: "0.9" },
  { loc: "/free-french-books/", freq: "monthly", pri: "0.9" },
  { loc: "/french-false-friends/", freq: "monthly", pri: "0.9" },
  { loc: "/read/", freq: "monthly", pri: "0.9" },
  ...CLASSICS.map((c) => ({ loc: `/read/${c.slug}/`, freq: "monthly", pri: "0.8" })),
  { loc: "/grammar/", freq: "monthly", pri: "0.9" },
  ...ordered.map((r) => ({ loc: `/grammar/${r.id}/`, freq: "monthly", pri: "0.7" })),
];
// llms.txt for AI assistants: every rule with its one-line answer.
const llms = readFileSync(join(OUT, "llms.txt"), "utf8").trimEnd();
writeFileSync(
  join(OUT, "llms.txt"),
  `${llms}\n\n## Common questions\n${Object.entries(FAQ).flatMap(([id, qs]) => qs.map(([q, a]) => `- ${q} ${a} (${SITE}/grammar/${id}/)`)).join("\n")}\n\n## Classic French texts with English translation and grammar notes\n${CLASSICS.map((c) => `- [${c.title}, ${c.author} (${c.year})](${SITE}/read/${c.slug}/): ${c.intro}`).join("\n")}\n\n## French false friends (${SITE}/french-false-friends/)\n${FALSE_FRIENDS.map((f) => `- ${f.fr}: ${f.means}, not ${f.not} (${f.notFr})`).join("\n")}\n\n## Grammar rules (one-line answers)\n${ordered.map((r) => `- [${SEO[r.id]?.title ?? r.title}](${SITE}/grammar/${r.id}/): ${summary(SEO[r.id]?.desc ?? r.explain[0])}`).join("\n")}\n`,
);

writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${today}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`).join("\n")}
</urlset>
`);
console.log(`grammar pages: ${ordered.length} rules + hub, sitemap: ${urls.length} urls`);
