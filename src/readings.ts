/**
 * 주일 독서·복음 — 한국어(매일미사) + 영어(USCCB/CCCB) + WYD(한국 전례력 영어)
 */

import {
  esc,
  seoulToday,
  comingSunday,
  sundayChipText,
  longDate,
  mountSiteChrome,
} from "./hymns.js";
import { parseAndConvertCitation, buildCitationFromSourceAndRef, type CitationParseResult } from "./korean-citation-parser.js";

type Region = "ko" | "wyd" | "us" | "ca";

interface DailyMissaSection {
  text?: string;
  citation?: string;
  source?: string;
  ref?: string;
}

interface DailyMissa {
  date: string | null;
  title: string;
  titlePlain: string;
  weekLabel?: string | null;
  announce?: string | null;
  color?: string;
  sourceUrl?: string | null;
  sections: Record<string, DailyMissaSection>;
}

interface EnglishReading {
  heading: string;
  citation: string;
  link: string;
}

interface EnglishReadings {
  date: string | null;
  title: string;
  lectionary?: string | null;
  sourceUrl?: string | null;
  region: "us" | "ca";
  regionNote?: string | null;
  cccbCalendarUrl?: string | null;
  readings: Record<string, EnglishReading>;
}

const REGION_LABELS: Record<Region, string> = {
  ko: "한국어",
  wyd: "English (WYD · 한국 전례력)",
  us: "English (USA)",
  ca: "English (Canada)",
};

const KO_READING_TABS = [
  { id: "reading1", key: "제1독서", label: "제1독서" },
  { id: "psalm", key: "화답송", label: "화답송" },
  { id: "reading2", key: "제2독서", label: "제2독서" },
  { id: "alleluia", key: "복음 환호송", label: "환호송" },
  { id: "gospel", key: "복음", label: "복음" },
] as const;

const EN_READING_TABS = [
  { id: "reading1", key: "reading1", label: "Reading 1" },
  { id: "psalm", key: "psalm", label: "Psalm" },
  { id: "reading2", key: "reading2", label: "Reading 2" },
  { id: "alleluia", key: "alleluia", label: "Alleluia" },
  { id: "gospel", key: "gospel", label: "Gospel" },
] as const;

function liturgyTitle(daily: DailyMissa | null): string {
  if (!daily) return "";
  if (daily.weekLabel) return daily.weekLabel.replace(/\s+/g, " ").trim();
  return (daily.titlePlain || daily.title || "")
    .replace(/^\[[^\]]+\]\s*/, "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function sectionBody(sec: DailyMissaSection | undefined): { meta: string; text: string } {
  if (!sec) return { meta: "", text: "" };
  const meta = [sec.source, sec.ref || sec.citation].filter(Boolean).join(" · ");
  return { meta, text: (sec.text || "").trim() };
}

function renderRegionSelector(currentRegion: Region): string {
  return `<div class="region-selector" role="tablist" aria-label="지역 선택">
    ${(["ko", "wyd", "us", "ca"] as Region[])
      .map(
        (r) =>
          `<button type="button" role="tab" data-region="${r}" aria-selected="${r === currentRegion}">${esc(REGION_LABELS[r])}</button>`
      )
      .join("")}
  </div>`;
}

function renderKoreanReadings(opts: {
  today: string;
  sunday: string;
  daily: DailyMissa | null;
  error?: boolean;
  activeId?: string;
}): string {
  const { today, sunday, daily, error } = opts;
  const dateLine = sundayChipText(today, sunday);
  const title = liturgyTitle(daily);
  const litChip =
    daily && title
      ? `<div class="liturgy-chip">${esc(daily.color ? `[${daily.color}] ${title}` : title)}</div>`
      : error
        ? `<div class="liturgy-chip muted">매일미사를 불러오지 못했어요</div>`
        : "";

  const available = KO_READING_TABS.filter((t) => {
    const sec = daily?.sections?.[t.key];
    return !!(sec?.text || sec?.source || sec?.citation);
  });
  const tabs = available.length ? available : [...KO_READING_TABS];
  const active = tabs.find((t) => t.id === opts.activeId)?.id || tabs[0]?.id || "reading1";

  const tabButtons = tabs
    .map((t) => {
      const selected = t.id === active ? ' aria-selected="true"' : ' aria-selected="false"';
      return `<button type="button" role="tab" id="tab-${esc(t.id)}" data-tab="${esc(t.id)}"${selected}>${esc(t.label)}</button>`;
    })
    .join("");

  const panels = tabs
    .map((t) => {
      const { meta, text } = sectionBody(daily?.sections?.[t.key]);
      const hidden = t.id === active ? "" : " hidden";
      const body = text
        ? `${meta ? `<p class="reading-meta">${esc(meta)}</p>` : ""}
           <div class="reading-text">${esc(text)}</div>`
        : `<p class="empty">${error ? "본문을 불러오지 못했어요." : "이 구간의 본문이 아직 없어요."}</p>`;
      return `<div class="tab-panel" id="panel-${esc(t.id)}" role="tabpanel" data-panel="${esc(t.id)}"${hidden}>
        <h2 class="sec-title">${esc(t.label)}</h2>
        <div class="sec-body">${body}</div>
      </div>`;
    })
    .join("");

  const sourceDaily = daily?.sourceUrl
    ? `<a href="${esc(daily.sourceUrl)}" target="_blank" rel="noopener">missa.cbck.or.kr</a>`
    : `<a href="https://missa.cbck.or.kr/" target="_blank" rel="noopener">missa.cbck.or.kr</a>`;

  return `<header>
    <div class="cross">✝</div>
    <h1>오늘 독서</h1>
    <p>주일 청년미사 제1독서·화답송·제2독서·복음</p>
    <div class="date-chip">${esc(dateLine)}</div>
    ${litChip}
  </header>
  <div class="mass-tabs" role="tablist" aria-label="독서 구간">${tabButtons}</div>
  <div class="order">${panels}</div>
  <p class="source">본문은 ${sourceDaily} 매일미사에서 불러왔습니다.</p>`;
}

function renderEnglishReadings(opts: {
  date: string;
  region: "us" | "ca";
  data: EnglishReadings | null;
  error?: boolean;
  activeId?: string;
}): string {
  const { date, region, data, error } = opts;
  const title = data?.title || "";
  const regionLabel = region === "ca" ? "Canada (NRSV-CE)" : "USA (NABRE)";

  const usccbDatePath = `${date.slice(5, 7)}${date.slice(8, 10)}${date.slice(2, 4)}.cfm`;
  const fallbackUrl = `https://bible.usccb.org/bible/readings/${usccbDatePath}`;

  const litChip = title
    ? `<div class="liturgy-chip">${esc(title)}</div>`
    : error
      ? `<div class="liturgy-chip muted">Could not load readings — <a href="${esc(fallbackUrl)}" target="_blank" rel="noopener">view on USCCB</a></div>`
      : "";

  const available = EN_READING_TABS.filter((t) => data?.readings?.[t.key]);
  const tabs = available.length ? available : [...EN_READING_TABS];
  const active = tabs.find((t) => t.id === opts.activeId)?.id || tabs[0]?.id || "reading1";

  const tabButtons = tabs
    .map((t) => {
      const selected = t.id === active ? ' aria-selected="true"' : ' aria-selected="false"';
      return `<button type="button" role="tab" id="tab-${esc(t.id)}" data-tab="${esc(t.id)}"${selected}>${esc(t.label)}</button>`;
    })
    .join("");

  const panels = tabs
    .map((t) => {
      const reading = data?.readings?.[t.key];
      const hidden = t.id === active ? "" : " hidden";
      const body = reading
        ? `<p class="reading-meta">${esc(reading.citation)}</p>
           <p class="reading-link"><a href="${esc(reading.link)}" target="_blank" rel="noopener">Read full text on USCCB →</a></p>
           <p class="copyright-note">Scripture texts are protected by copyright. Only citations and links are shown.</p>`
        : `<p class="empty">${error ? "Could not load reading." : "No reading for this section today."}</p>`;
      return `<div class="tab-panel" id="panel-${esc(t.id)}" role="tabpanel" data-panel="${esc(t.id)}"${hidden}>
        <h2 class="sec-title">${esc(reading?.heading || t.label)}</h2>
        <div class="sec-body">${body}</div>
      </div>`;
    })
    .join("");

  const sourceUrl = data?.sourceUrl || "https://bible.usccb.org/";
  const sourceLink = `<a href="${esc(sourceUrl)}" target="_blank" rel="noopener">bible.usccb.org</a>`;

  const regionNote =
    region === "ca"
      ? `<p class="region-note">⚠️ Canada may differ on transferred feasts (Epiphany, Ascension → Sunday). 
         <a href="${esc(data?.cccbCalendarUrl || "https://www.cccb.ca/liturgy-sacraments/resources-in-english/liturgical-calendar/")}" target="_blank" rel="noopener">Check CCCB Calendar</a></p>`
      : "";

  return `<header>
    <div class="cross">✝</div>
    <h1>Daily Readings</h1>
    <p>${esc(regionLabel)} · Citations only (copyright)</p>
    <div class="date-chip">${esc(longDate(date, { withYear: true }))}</div>
    ${litChip}
  </header>
  ${regionNote}
  <div class="mass-tabs" role="tablist" aria-label="Readings">${tabButtons}</div>
  <div class="order">${panels}</div>
  <p class="source">Citations from ${sourceLink}. Full texts on the official site.</p>`;
}

/** WYD mode: Korean calendar with English citations */
const WYD_READING_TABS = [
  { id: "reading1", key: "제1독서", label: "Reading 1", enKey: "reading1" },
  { id: "psalm", key: "화답송", label: "Psalm", enKey: "psalm" },
  { id: "reading2", key: "제2독서", label: "Reading 2", enKey: "reading2" },
  { id: "alleluia", key: "복음 환호송", label: "Alleluia", enKey: "alleluia" },
  { id: "gospel", key: "복음", label: "Gospel", enKey: "gospel" },
] as const;

interface WydCitationInfo {
  koreanCitation: string;
  englishCitation: string | null;
  usccbLink: string | null;
  parseResult: CitationParseResult;
}

function convertKoreanSectionToEnglish(sec: DailyMissaSection | undefined): WydCitationInfo | null {
  if (!sec) return null;
  
  // Build citation: use citation field if present, otherwise combine source + ref
  let citation = sec.citation || "";
  if (!citation && sec.source && sec.ref) {
    // Build from source (book name) + ref (chapter:verses)
    citation = buildCitationFromSourceAndRef(sec.source, sec.ref) || "";
  }
  if (!citation) {
    citation = sec.ref || sec.source || "";
  }
  if (!citation) return null;
  
  const parseResult = parseAndConvertCitation(citation);
  return {
    koreanCitation: citation,
    englishCitation: parseResult.success ? parseResult.parsed!.fullEnglish : null,
    usccbLink: parseResult.success ? parseResult.parsed!.usccbLink : null,
    parseResult,
  };
}

function renderWydReadings(opts: {
  today: string;
  sunday: string;
  daily: DailyMissa | null;
  error?: boolean;
  activeId?: string;
}): string {
  const { today, sunday, daily, error } = opts;
  const dateLabel = longDate(sunday, { withYear: true });
  
  const weekOrTitle = daily?.weekLabel || liturgyTitle(daily);
  const litChip = daily && weekOrTitle
    ? `<div class="liturgy-chip">${esc(daily.color ? `[${daily.color}] ${weekOrTitle}` : weekOrTitle)}</div>`
    : error
      ? `<div class="liturgy-chip muted">Could not load Korean lectionary</div>`
      : "";

  const wydNote = `<p class="wyd-calendar-note">📅 This follows the <strong>Korean liturgical calendar</strong> (한국 전례력) as used at <strong>WYD Seoul 2027</strong>.</p>`;

  const available = WYD_READING_TABS.filter((t) => {
    const sec = daily?.sections?.[t.key];
    return !!(sec?.text || sec?.source || sec?.citation);
  });
  const tabs = available.length ? available : [...WYD_READING_TABS];
  const active = tabs.find((t) => t.id === opts.activeId)?.id || tabs[0]?.id || "reading1";

  const tabButtons = tabs
    .map((t) => {
      const selected = t.id === active ? ' aria-selected="true"' : ' aria-selected="false"';
      return `<button type="button" role="tab" id="tab-${esc(t.id)}" data-tab="${esc(t.id)}"${selected}>${esc(t.label)}</button>`;
    })
    .join("");

  const panels = tabs
    .map((t) => {
      const sec = daily?.sections?.[t.key];
      const info = convertKoreanSectionToEnglish(sec);
      const hidden = t.id === active ? "" : " hidden";
      
      let body: string;
      if (info) {
        if (info.englishCitation && info.usccbLink) {
          body = `<p class="reading-meta">${esc(info.englishCitation)}</p>
            <p class="reading-korean-cite">(${esc(info.koreanCitation)})</p>
            <p class="reading-link"><a href="${esc(info.usccbLink)}" target="_blank" rel="noopener">Read on USCCB →</a></p>
            <p class="copyright-note">Scripture texts are protected by copyright. Only citations and links are shown.</p>`;
        } else {
          const missaUrl = daily?.sourceUrl || "https://missa.cbck.or.kr/";
          body = `<p class="reading-meta">${esc(info.koreanCitation)}</p>
            <p class="parse-warning">⚠️ Could not convert citation to English</p>
            <p class="reading-link"><a href="${esc(missaUrl)}" target="_blank" rel="noopener">View on 매일미사 →</a></p>`;
        }
      } else {
        body = `<p class="empty">${error ? "Could not load reading." : "No reading for this section today."}</p>`;
      }
      
      return `<div class="tab-panel" id="panel-${esc(t.id)}" role="tabpanel" data-panel="${esc(t.id)}"${hidden}>
        <h2 class="sec-title">${esc(t.label)}</h2>
        <div class="sec-body">${body}</div>
      </div>`;
    })
    .join("");

  const sourceDaily = daily?.sourceUrl
    ? `<a href="${esc(daily.sourceUrl)}" target="_blank" rel="noopener">missa.cbck.or.kr</a>`
    : `<a href="https://missa.cbck.or.kr/" target="_blank" rel="noopener">missa.cbck.or.kr</a>`;

  return `<header>
    <div class="cross">✝</div>
    <h1>Daily Readings</h1>
    <p>WYD Seoul 2027 · Korean Calendar · Citations only</p>
    <div class="date-chip">${esc(dateLabel)}</div>
    ${litChip}
  </header>
  ${wydNote}
  <div class="mass-tabs" role="tablist" aria-label="Readings">${tabButtons}</div>
  <div class="order">${panels}</div>
  <p class="source">Liturgical calendar and citations from ${sourceDaily} 매일미사 (Korean Catholic Bishops' Conference). Full texts on <a href="https://bible.usccb.org/" target="_blank" rel="noopener">USCCB</a>.</p>`;
}

async function loadDailyMissa(date: string): Promise<{ daily?: DailyMissa; error?: boolean }> {
  try {
    const r = await fetch(`/api/daily-missa?date=${encodeURIComponent(date)}`);
    if (!r.ok) throw new Error(String(r.status));
    const daily = (await r.json()) as DailyMissa;
    if (!daily?.title && !daily?.sections) throw new Error("empty");
    return { daily };
  } catch {
    return { error: true };
  }
}

async function loadEnglishReadings(
  date: string,
  region: "us" | "ca"
): Promise<{ data?: EnglishReadings; error?: boolean }> {
  try {
    const r = await fetch(
      `/api/english-readings?date=${encodeURIComponent(date)}&region=${region}`
    );
    if (!r.ok) throw new Error(String(r.status));
    const data = (await r.json()) as EnglishReadings;
    if (!data?.title && !data?.readings) throw new Error("empty");
    return { data };
  } catch {
    return { error: true };
  }
}

function initTabs(root: ParentNode, initialId: string): void {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"][data-tab]')];
  const panels = root.querySelectorAll<HTMLElement>(".tab-panel");

  function select(tabId: string): void {
    tabs.forEach((t) => {
      const on = t.dataset.tab === tabId;
      t.setAttribute("aria-selected", String(on));
      if (on) t.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
    panels.forEach((p) => {
      p.hidden = p.dataset.panel !== tabId;
    });
    try {
      const url = new URL(location.href);
      url.hash = tabId;
      history.replaceState(null, "", url.toString());
    } catch {
      /* ignore */
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.dataset.tab;
      if (id) select(id);
    });
  });

  if (initialId) select(initialId);
}

function getSavedRegion(): Region {
  try {
    const r = localStorage.getItem("ym_region") as Region | null;
    if (r && ["ko", "wyd", "us", "ca"].includes(r)) return r;
  } catch {
    /* ignore */
  }
  return "ko";
}

function saveRegion(r: Region): void {
  try {
    localStorage.setItem("ym_region", r);
  } catch {
    /* ignore */
  }
}

export async function mount(root: HTMLElement): Promise<void> {
  root.innerHTML = `
<div class="wrap">
  <div data-site-nav></div>
  <main id="readings-root"><div class="loading">독서 불러오는 중…</div></main>
  <footer>
    <div data-site-footer></div>
  </footer>
</div>`;
  mountSiteChrome("readings");

  const today = seoulToday();
  const sunday = comingSunday(today);
  const main = document.getElementById("readings-root");
  if (!main) return;

  let currentRegion = getSavedRegion();

  async function render(region: Region): Promise<void> {
    currentRegion = region;
    saveRegion(region);
    const isEnglish = region !== "ko";
    main!.innerHTML = `<div class="loading">${isEnglish ? "Loading readings…" : "독서 불러오는 중…"}</div>`;

    const hash = location.hash.replace(/^#/, "");
    const validTab = ["reading1", "psalm", "reading2", "alleluia", "gospel"].includes(hash);
    const activeId = validTab ? hash : undefined;

    let content: string;
    if (region === "ko") {
      const { daily = null, error } = await loadDailyMissa(sunday);
      content =
        renderRegionSelector(region) +
        renderKoreanReadings({ today, sunday, daily, error: !!error, activeId });
    } else if (region === "wyd") {
      const { daily = null, error } = await loadDailyMissa(sunday);
      content =
        renderRegionSelector(region) +
        renderWydReadings({ today, sunday, daily, error: !!error, activeId });
    } else {
      const { data = null, error } = await loadEnglishReadings(sunday, region);
      content =
        renderRegionSelector(region) +
        renderEnglishReadings({ date: sunday, region, data, error: !!error, activeId });
    }

    main!.innerHTML = content;
    initTabs(main!, activeId || "reading1");

    main!.querySelectorAll<HTMLButtonElement>("[data-region]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = btn.dataset.region as Region;
        if (r && r !== currentRegion) {
          void render(r);
        }
      });
    });
  }

  await render(currentRegion);
}

function boot(): void {
  const root = document.getElementById("app");
  if (!root) return;
  void mount(root);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
