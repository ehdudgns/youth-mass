/** USCCB Daily Readings HTML → structured JSON (citations only, no text) */

function stripTags(html) {
  let s = String(html || "");
  s = s.replace(/<br\s*\/?>/gi, " ");
  s = s.replace(/<\/(?:div|p|h[1-6]|li|tr|blockquote)>/gi, " ");
  s = s.replace(/<[^>]+>/g, "");
  s = s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
  s = s.replace(/\u00a0/g, " ");
  s = s.replace(/\s+/g, " ");
  return s.trim();
}

function ymdToUsccbPath(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return null;
  const yy = m[1].slice(2);
  return `${m[2]}${m[3]}${yy}.cfm`;
}

const READING_KEYS = {
  "reading 1": "reading1",
  "reading i": "reading1",
  "first reading": "reading1",
  "responsorial psalm": "psalm",
  "reading 2": "reading2",
  "reading ii": "reading2",
  "second reading": "reading2",
  "alleluia": "alleluia",
  "verse before the gospel": "alleluia",
  "gospel acclamation": "alleluia",
  "gospel": "gospel",
};

function normalizeKey(raw) {
  const lc = raw.toLowerCase().trim();
  for (const [pat, key] of Object.entries(READING_KEYS)) {
    if (lc === pat || lc.startsWith(pat)) return key;
  }
  return null;
}

export function parseUsccbHtml(html, { date, sourceUrl } = {}) {
  const ogTitle = /<meta\s+property="og:title"\s+content="([^"]+)"/i.exec(html);
  const h2All = html.matchAll(/<h2(?:\s+[^>]*)?>([^<]+)/gi);
  
  let title = "";
  for (const m of h2All) {
    const text = m[1].trim();
    if (text && !["Menu", "Main", "Get", "Dive"].some((x) => text.startsWith(x))) {
      title = text;
      break;
    }
  }
  if (!title && ogTitle) {
    title = ogTitle[1].replace(/\s*\|\s*USCCB$/, "").trim();
  }

  const lecMatch = /Lectionary:\s*(\d+)/i.exec(html);
  const lectionary = lecMatch ? lecMatch[1] : null;

  const readings = {};
  const headerRe = /<header\s+class="content-header"[^>]*>([\s\S]*?)<\/header>/gi;
  let match;
  
  while ((match = headerRe.exec(html)) !== null) {
    const headerHtml = match[1];
    const nameMatch = /<h3\s+class="name"[^>]*>([^<]+)/i.exec(headerHtml);
    if (!nameMatch) continue;
    
    const rawName = stripTags(nameMatch[1]);
    const key = normalizeKey(rawName);
    if (!key) continue;

    const addrMatch = /<p\s+class="address"[^>]*>([\s\S]*?)<\/p>/i.exec(headerHtml);
    if (!addrMatch) continue;
    
    const linkMatch = /<a\s+href="([^"]+)"[^>]*>([^<]+)/i.exec(addrMatch[1]);
    if (!linkMatch) continue;

    const citation = stripTags(linkMatch[2]);
    const link = linkMatch[1].trim();

    readings[key] = { heading: rawName.trim(), citation, link };
  }

  return {
    date: date || null,
    title,
    lectionary,
    sourceUrl: sourceUrl || null,
    readings,
  };
}

export async function fetchUsccbReadings(ymd) {
  const path = ymdToUsccbPath(ymd);
  if (!path) throw new Error("Invalid date format (expected YYYY-MM-DD)");
  
  const sourceUrl = `https://bible.usccb.org/bible/readings/${path}`;
  const res = await fetch(sourceUrl, {
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; youth-mass/1.0; +https://rosary-prayer-kr.netlify.app)",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "accept-language": "en-US,en;q=0.9",
    },
  });
  
  if (!res.ok) {
    throw new Error(`Failed to fetch USCCB readings (${res.status})`);
  }
  
  const html = await res.text();
  if (!/<h3\s+class="name"/i.test(html)) {
    throw new Error("Could not parse USCCB readings page format");
  }
  
  return parseUsccbHtml(html, { date: ymd, sourceUrl });
}

export { ymdToUsccbPath };
