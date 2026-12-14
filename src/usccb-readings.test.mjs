import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseUsccbHtml, ymdToUsccbPath } from "../netlify/functions/_shared/usccb-readings.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixture = (name) => readFileSync(join(__dirname, "__fixtures__", name), "utf8");

test("ymdToUsccbPath converts YYYY-MM-DD to MMDDYY.cfm", () => {
  assert.equal(ymdToUsccbPath("2026-12-14"), "121426.cfm");
  assert.equal(ymdToUsccbPath("2026-01-05"), "010526.cfm");
  assert.equal(ymdToUsccbPath("2025-03-31"), "033125.cfm");
  assert.equal(ymdToUsccbPath("invalid"), null);
});

test("parseUsccbHtml extracts liturgical title (Dec 14 memorial)", () => {
  const html = fixture("usccb-121426.html");
  const result = parseUsccbHtml(html, { date: "2026-12-14" });
  
  assert.equal(result.date, "2026-12-14");
  assert.ok(result.title.includes("Saint John of the Cross"));
  assert.equal(result.lectionary, "187");
});

test("parseUsccbHtml extracts Reading 1 citation (Dec 14)", () => {
  const html = fixture("usccb-121426.html");
  const result = parseUsccbHtml(html);
  
  assert.ok(result.readings.reading1);
  assert.equal(result.readings.reading1.heading, "Reading 1");
  assert.ok(result.readings.reading1.citation.includes("Numbers 24"));
  assert.ok(result.readings.reading1.link.includes("numbers/24"));
});

test("parseUsccbHtml extracts Responsorial Psalm (Dec 14)", () => {
  const html = fixture("usccb-121426.html");
  const result = parseUsccbHtml(html);
  
  assert.ok(result.readings.psalm);
  assert.equal(result.readings.psalm.heading, "Responsorial Psalm");
  assert.ok(result.readings.psalm.citation.includes("Psalm 25"));
});

test("parseUsccbHtml extracts Alleluia (Dec 14)", () => {
  const html = fixture("usccb-121426.html");
  const result = parseUsccbHtml(html);
  
  assert.ok(result.readings.alleluia);
  assert.equal(result.readings.alleluia.heading, "Alleluia");
  assert.ok(result.readings.alleluia.citation.includes("Psalm 85"));
});

test("parseUsccbHtml extracts Gospel (Dec 14)", () => {
  const html = fixture("usccb-121426.html");
  const result = parseUsccbHtml(html);
  
  assert.ok(result.readings.gospel);
  assert.equal(result.readings.gospel.heading, "Gospel");
  assert.ok(result.readings.gospel.citation.includes("Matthew 21"));
  assert.ok(result.readings.gospel.link.includes("matthew/21"));
});

test("parseUsccbHtml handles solemnity with Reading 2 (Dec 8 Immaculate Conception)", () => {
  const html = fixture("usccb-120826.html");
  const result = parseUsccbHtml(html, { date: "2026-12-08" });
  
  assert.equal(result.date, "2026-12-08");
  assert.ok(result.title.includes("Immaculate Conception"));
  
  assert.ok(result.readings.reading1);
  assert.ok(result.readings.reading1.citation.includes("Genesis 3"));
  
  assert.ok(result.readings.psalm);
  assert.ok(result.readings.psalm.citation.includes("Psalm 98"));
  
  assert.ok(result.readings.reading2, "Solemnities have Reading 2");
  assert.ok(result.readings.reading2.citation.includes("Ephesians 1"));
  
  assert.ok(result.readings.alleluia);
  assert.ok(result.readings.alleluia.citation.includes("Luke 1:28"));
  
  assert.ok(result.readings.gospel);
  assert.ok(result.readings.gospel.citation.includes("Luke 1:26-38"));
});

test("parseUsccbHtml does not include full text (copyright)", () => {
  const html = fixture("usccb-121426.html");
  const result = parseUsccbHtml(html);
  
  for (const key of Object.keys(result.readings)) {
    const reading = result.readings[key];
    assert.ok(!reading.text, `${key} should not have text property`);
    assert.ok(reading.citation, `${key} should have citation`);
    assert.ok(reading.link, `${key} should have link`);
  }
});
