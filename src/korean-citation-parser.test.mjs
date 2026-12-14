import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseKoreanCitation,
  parsePsalmCitation,
  parseAndConvertCitation,
  convertVerseNotation,
  KOREAN_TO_ENGLISH_BOOKS,
} from "../public/mass/korean-citation-parser.js";

// Test verse notation conversion
test("convertVerseNotation: basic range", () => {
  assert.equal(convertVerseNotation("2-7"), "2-7");
});

test("convertVerseNotation: multiple ranges with period separator", () => {
  assert.equal(convertVerseNotation("2-7.15-17"), "2-7, 15-17");
});

test("convertVerseNotation: Korean part markers ㄱ/ㄴ/ㄷ", () => {
  assert.equal(convertVerseNotation("15-17ㄱ"), "15-17a");
  assert.equal(convertVerseNotation("1ㄴ-5"), "1b-5");
  assert.equal(convertVerseNotation("3ㄷ"), "3c");
});

test("convertVerseNotation: complex citation", () => {
  assert.equal(convertVerseNotation("2-7.15-17ㄱ"), "2-7, 15-17a");
});

test("convertVerseNotation: with existing comma", () => {
  assert.equal(convertVerseNotation("1, 3-5"), "1, 3-5");
});

// Test real Sunday citations
test("parseKoreanCitation: 민수 (Numbers) - Ordinary Sunday", () => {
  const result = parseKoreanCitation("민수 24,2-7.15-17ㄱ");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Numbers");
  assert.equal(result.parsed?.chapter, 24);
  assert.equal(result.parsed?.verses, "2-7, 15-17a");
  assert.equal(result.parsed?.fullEnglish, "Numbers 24:2-7, 15-17a");
  assert.equal(result.parsed?.usccbLink, "https://bible.usccb.org/bible/numbers/24");
});

test("parseKoreanCitation: 마태오 (Matthew) - Gospel", () => {
  const result = parseKoreanCitation("마태오 5,1-12ㄱ");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Matthew");
  assert.equal(result.parsed?.chapter, 5);
  assert.equal(result.parsed?.verses, "1-12a");
  assert.equal(result.parsed?.fullEnglish, "Matthew 5:1-12a");
});

test("parseKoreanCitation: 필리피 (Philippians) - Epistle", () => {
  const result = parseKoreanCitation("필리피 4,4-7");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Philippians");
  assert.equal(result.parsed?.chapter, 4);
  assert.equal(result.parsed?.verses, "4-7");
  assert.equal(result.parsed?.fullEnglish, "Philippians 4:4-7");
});

test("parseKoreanCitation: 지혜 (Wisdom) - Deuterocanonical", () => {
  const result = parseKoreanCitation("지혜 7,22ㄴ-8,1");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Wisdom");
  assert.equal(result.parsed?.chapter, 7);
  // Note: cross-chapter citations link to first chapter
  assert.equal(result.parsed?.usccbLink, "https://bible.usccb.org/bible/wisdom/7");
});

test("parseKoreanCitation: 이사야 (Isaiah) - Major Prophet", () => {
  const result = parseKoreanCitation("이사야 11,1-10");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Isaiah");
  assert.equal(result.parsed?.chapter, 11);
  assert.equal(result.parsed?.fullEnglish, "Isaiah 11:1-10");
});

test("parseKoreanCitation: 로마 (Romans) - Epistle abbreviation", () => {
  const result = parseKoreanCitation("로마 15,4-9");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Romans");
  assert.equal(result.parsed?.fullEnglish, "Romans 15:4-9");
});

test("parseKoreanCitation: 사도행전 (Acts) - Solemnity", () => {
  const result = parseKoreanCitation("사도행전 2,1-11");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Acts");
  assert.equal(result.parsed?.fullEnglish, "Acts 2:1-11");
});

test("parseKoreanCitation: with ▥ prefix (reading marker)", () => {
  const result = parseKoreanCitation("▥ 에페소 1,3-6.11-12");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Ephesians");
  assert.equal(result.parsed?.fullEnglish, "Ephesians 1:3-6, 11-12");
});

test("parseKoreanCitation: 1코린토 (1 Corinthians)", () => {
  const result = parseKoreanCitation("1코린토 12,3ㄴ-7.12-13");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "1 Corinthians");
  assert.equal(result.parsed?.verses, "3b-7, 12-13");
});

test("parseKoreanCitation: 요한묵시록 (Revelation)", () => {
  const result = parseKoreanCitation("요한묵시록 21,1-5ㄱ");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Revelation");
  assert.equal(result.parsed?.fullEnglish, "Revelation 21:1-5a");
});

// Test Psalm citations
test("parsePsalmCitation: simple Psalm", () => {
  const result = parsePsalmCitation("시편 23,1-6");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Psalm");
  assert.equal(result.parsed?.chapter, 23);
  assert.equal(result.parsed?.fullEnglish, "Psalm 23:1-6");
  assert.equal(result.parsed?.usccbLink, "https://bible.usccb.org/bible/psalms/23");
});

test("parsePsalmCitation: Psalm with Septuagint numbering in parentheses", () => {
  // Hebrew 72 = Septuagint 71
  const result = parsePsalmCitation("시편 72(71),1-2.7-8.12-13.17");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.chapter, 72); // Uses Hebrew numbering
  assert.equal(result.parsed?.verses, "1-2, 7-8, 12-13, 17");
  assert.equal(result.parsed?.fullEnglish, "Psalm 72:1-2, 7-8, 12-13, 17");
});

test("parsePsalmCitation: Psalm with part markers", () => {
  const result = parsePsalmCitation("시편 119,105.112.1ㄱ");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.verses, "105, 112, 1a");
});

test("parsePsalmCitation: Psalm 51 (Miserere)", () => {
  const result = parsePsalmCitation("시편 51,3-4.5-6ㄱ.6ㄴ-7.12-13.17");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.chapter, 51);
  assert.equal(result.parsed?.verses, "3-4, 5-6a, 6b-7, 12-13, 17");
});

// Test smart parser
test("parseAndConvertCitation: routes Psalm correctly", () => {
  const result = parseAndConvertCitation("시편 100,1-5");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Psalm");
});

test("parseAndConvertCitation: routes non-Psalm correctly", () => {
  const result = parseAndConvertCitation("창세기 1,1-5");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Genesis");
});

// Test error cases
test("parseKoreanCitation: unknown book", () => {
  const result = parseKoreanCitation("알 수 없는 책 1,1");
  assert.equal(result.success, false);
  assert.ok(result.error?.includes("Unknown book"));
});

test("parseKoreanCitation: empty string", () => {
  const result = parseKoreanCitation("");
  assert.equal(result.success, false);
});

// Verify all 73 books are mapped
test("KOREAN_TO_ENGLISH_BOOKS: has mappings for key books", () => {
  // Spot check important books
  const checks = [
    ["창세기", "Genesis"],
    ["탈출기", "Exodus"],
    ["시편", "Psalm"],
    ["이사야", "Isaiah"],
    ["마태오", "Matthew"],
    ["요한", "John"],
    ["사도행전", "Acts"],
    ["로마", "Romans"],
    ["요한묵시록", "Revelation"],
    ["지혜", "Wisdom"],
    ["집회", "Sirach"],
    ["토빗", "Tobit"],
    ["마카베오상", "1 Maccabees"],
  ];
  
  for (const [korean, english] of checks) {
    const info = KOREAN_TO_ENGLISH_BOOKS[korean];
    assert.ok(info, `Missing mapping for ${korean}`);
    assert.equal(info.english, english, `Wrong English name for ${korean}`);
  }
});

// Test real weekday citation examples
test("parseKoreanCitation: weekday - 열왕기상 (1 Kings)", () => {
  const result = parseKoreanCitation("열왕기상 19,16ㄴ.19-21");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "1 Kings");
  assert.equal(result.parsed?.verses, "16b, 19-21");
});

test("parseKoreanCitation: 갈라티아 (Galatians)", () => {
  const result = parseKoreanCitation("갈라티아 5,1.13-18");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.bookEnglish, "Galatians");
  assert.equal(result.parsed?.verses, "1, 13-18");
});

// Test Gospel acclamation format (often just a verse reference)
test("parseKoreanCitation: 요한 (John) - single verse", () => {
  const result = parseKoreanCitation("요한 14,6");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.fullEnglish, "John 14:6");
});

// Verify Hebrew/English Psalm numbering alignment
test("parsePsalmCitation: Psalm 22 (Hebrew) - no offset needed", () => {
  // Korean lectionary uses Hebrew numbering, same as English
  const result = parsePsalmCitation("시편 22,8-9.17-18ㄱ.19-20.23-24");
  assert.equal(result.success, true);
  assert.equal(result.parsed?.chapter, 22); // No conversion needed
  assert.equal(result.parsed?.fullEnglish, "Psalm 22:8-9, 17-18a, 19-20, 23-24");
});
