/**
 * Korean Bible citation to English converter.
 * Converts Korean 매일미사 citations to English format with USCCB links.
 */
/** All 73 Catholic Bible books: Korean name/abbreviations → English name + USCCB slug */
export const KOREAN_TO_ENGLISH_BOOKS = {
    // Old Testament - Pentateuch
    "창세": { english: "Genesis", usccb: "genesis" },
    "창세기": { english: "Genesis", usccb: "genesis" },
    "탈출": { english: "Exodus", usccb: "exodus" },
    "탈출기": { english: "Exodus", usccb: "exodus" },
    "레위": { english: "Leviticus", usccb: "leviticus" },
    "레위기": { english: "Leviticus", usccb: "leviticus" },
    "민수": { english: "Numbers", usccb: "numbers" },
    "민수기": { english: "Numbers", usccb: "numbers" },
    "신명": { english: "Deuteronomy", usccb: "deuteronomy" },
    "신명기": { english: "Deuteronomy", usccb: "deuteronomy" },
    // Historical Books
    "여호수아": { english: "Joshua", usccb: "joshua" },
    "여호": { english: "Joshua", usccb: "joshua" },
    "판관": { english: "Judges", usccb: "judges" },
    "판관기": { english: "Judges", usccb: "judges" },
    "룻": { english: "Ruth", usccb: "ruth" },
    "룻기": { english: "Ruth", usccb: "ruth" },
    "사무엘상": { english: "1 Samuel", usccb: "1samuel" },
    "사무엘 상": { english: "1 Samuel", usccb: "1samuel" },
    "1사무": { english: "1 Samuel", usccb: "1samuel" },
    "사무엘하": { english: "2 Samuel", usccb: "2samuel" },
    "사무엘 하": { english: "2 Samuel", usccb: "2samuel" },
    "2사무": { english: "2 Samuel", usccb: "2samuel" },
    "열왕상": { english: "1 Kings", usccb: "1kings" },
    "열왕기상": { english: "1 Kings", usccb: "1kings" },
    "열왕기 상": { english: "1 Kings", usccb: "1kings" },
    "1열왕": { english: "1 Kings", usccb: "1kings" },
    "열왕하": { english: "2 Kings", usccb: "2kings" },
    "열왕기하": { english: "2 Kings", usccb: "2kings" },
    "열왕기 하": { english: "2 Kings", usccb: "2kings" },
    "2열왕": { english: "2 Kings", usccb: "2kings" },
    "역대상": { english: "1 Chronicles", usccb: "1chronicles" },
    "역대기상": { english: "1 Chronicles", usccb: "1chronicles" },
    "역대기 상": { english: "1 Chronicles", usccb: "1chronicles" },
    "1역대": { english: "1 Chronicles", usccb: "1chronicles" },
    "역대하": { english: "2 Chronicles", usccb: "2chronicles" },
    "역대기하": { english: "2 Chronicles", usccb: "2chronicles" },
    "역대기 하": { english: "2 Chronicles", usccb: "2chronicles" },
    "2역대": { english: "2 Chronicles", usccb: "2chronicles" },
    "에즈라": { english: "Ezra", usccb: "ezra" },
    "에즈": { english: "Ezra", usccb: "ezra" },
    "느헤미야": { english: "Nehemiah", usccb: "nehemiah" },
    "느헤": { english: "Nehemiah", usccb: "nehemiah" },
    "토빗": { english: "Tobit", usccb: "tobit" },
    "토비": { english: "Tobit", usccb: "tobit" },
    "유딧": { english: "Judith", usccb: "judith" },
    "에스테르": { english: "Esther", usccb: "esther" },
    "에스텔": { english: "Esther", usccb: "esther" },
    "에스": { english: "Esther", usccb: "esther" },
    "마카베오상": { english: "1 Maccabees", usccb: "1maccabees" },
    "마카베오 상": { english: "1 Maccabees", usccb: "1maccabees" },
    "1마카": { english: "1 Maccabees", usccb: "1maccabees" },
    "마카베오하": { english: "2 Maccabees", usccb: "2maccabees" },
    "마카베오 하": { english: "2 Maccabees", usccb: "2maccabees" },
    "2마카": { english: "2 Maccabees", usccb: "2maccabees" },
    // Wisdom Books
    "욥": { english: "Job", usccb: "job" },
    "욥기": { english: "Job", usccb: "job" },
    "시편": { english: "Psalm", usccb: "psalms" },
    "잠언": { english: "Proverbs", usccb: "proverbs" },
    "코헬렛": { english: "Ecclesiastes", usccb: "ecclesiastes" },
    "전도": { english: "Ecclesiastes", usccb: "ecclesiastes" },
    "아가": { english: "Song of Songs", usccb: "songofsongs" },
    "지혜": { english: "Wisdom", usccb: "wisdom" },
    "지혜서": { english: "Wisdom", usccb: "wisdom" },
    "집회": { english: "Sirach", usccb: "sirach" },
    "집회서": { english: "Sirach", usccb: "sirach" },
    // Major Prophets
    "이사야": { english: "Isaiah", usccb: "isaiah" },
    "이사야서": { english: "Isaiah", usccb: "isaiah" },
    "이사": { english: "Isaiah", usccb: "isaiah" },
    "예레미야": { english: "Jeremiah", usccb: "jeremiah" },
    "예레": { english: "Jeremiah", usccb: "jeremiah" },
    "애가": { english: "Lamentations", usccb: "lamentations" },
    "바룩": { english: "Baruch", usccb: "baruch" },
    "에제키엘": { english: "Ezekiel", usccb: "ezekiel" },
    "에제": { english: "Ezekiel", usccb: "ezekiel" },
    "다니엘": { english: "Daniel", usccb: "daniel" },
    "다니": { english: "Daniel", usccb: "daniel" },
    // Minor Prophets
    "호세아": { english: "Hosea", usccb: "hosea" },
    "호세": { english: "Hosea", usccb: "hosea" },
    "요엘": { english: "Joel", usccb: "joel" },
    "아모스": { english: "Amos", usccb: "amos" },
    "오바드야": { english: "Obadiah", usccb: "obadiah" },
    "오바디": { english: "Obadiah", usccb: "obadiah" },
    "요나": { english: "Jonah", usccb: "jonah" },
    "미카": { english: "Micah", usccb: "micah" },
    "나훔": { english: "Nahum", usccb: "nahum" },
    "하바꾹": { english: "Habakkuk", usccb: "habakkuk" },
    "하바": { english: "Habakkuk", usccb: "habakkuk" },
    "스바니야": { english: "Zephaniah", usccb: "zephaniah" },
    "스바": { english: "Zephaniah", usccb: "zephaniah" },
    "하깨": { english: "Haggai", usccb: "haggai" },
    "즈카르야": { english: "Zechariah", usccb: "zechariah" },
    "즈카": { english: "Zechariah", usccb: "zechariah" },
    "말라키": { english: "Malachi", usccb: "malachi" },
    "말라": { english: "Malachi", usccb: "malachi" },
    // New Testament - Gospels
    "마태오": { english: "Matthew", usccb: "matthew" },
    "마태": { english: "Matthew", usccb: "matthew" },
    "마르코": { english: "Mark", usccb: "mark" },
    "마르": { english: "Mark", usccb: "mark" },
    "루카": { english: "Luke", usccb: "luke" },
    "루가": { english: "Luke", usccb: "luke" },
    "요한": { english: "John", usccb: "john" },
    // Acts
    "사도행전": { english: "Acts", usccb: "acts" },
    "사도": { english: "Acts", usccb: "acts" },
    // Pauline Epistles
    "로마": { english: "Romans", usccb: "romans" },
    "로마서": { english: "Romans", usccb: "romans" },
    "1코린토": { english: "1 Corinthians", usccb: "1corinthians" },
    "코린토1서": { english: "1 Corinthians", usccb: "1corinthians" },
    "코린토 1서": { english: "1 Corinthians", usccb: "1corinthians" },
    "고린토전": { english: "1 Corinthians", usccb: "1corinthians" },
    "2코린토": { english: "2 Corinthians", usccb: "2corinthians" },
    "코린토2서": { english: "2 Corinthians", usccb: "2corinthians" },
    "코린토 2서": { english: "2 Corinthians", usccb: "2corinthians" },
    "고린토후": { english: "2 Corinthians", usccb: "2corinthians" },
    "갈라티아": { english: "Galatians", usccb: "galatians" },
    "갈라": { english: "Galatians", usccb: "galatians" },
    "에페소": { english: "Ephesians", usccb: "ephesians" },
    "에페": { english: "Ephesians", usccb: "ephesians" },
    "필리피": { english: "Philippians", usccb: "philippians" },
    "필리": { english: "Philippians", usccb: "philippians" },
    "콜로새": { english: "Colossians", usccb: "colossians" },
    "콜로": { english: "Colossians", usccb: "colossians" },
    "1테살로니카": { english: "1 Thessalonians", usccb: "1thessalonians" },
    "테살로니카1서": { english: "1 Thessalonians", usccb: "1thessalonians" },
    "테살로니카 1서": { english: "1 Thessalonians", usccb: "1thessalonians" },
    "2테살로니카": { english: "2 Thessalonians", usccb: "2thessalonians" },
    "테살로니카2서": { english: "2 Thessalonians", usccb: "2thessalonians" },
    "테살로니카 2서": { english: "2 Thessalonians", usccb: "2thessalonians" },
    "1티모테오": { english: "1 Timothy", usccb: "1timothy" },
    "티모테오1서": { english: "1 Timothy", usccb: "1timothy" },
    "티모테오 1서": { english: "1 Timothy", usccb: "1timothy" },
    "2티모테오": { english: "2 Timothy", usccb: "2timothy" },
    "티모테오2서": { english: "2 Timothy", usccb: "2timothy" },
    "티모테오 2서": { english: "2 Timothy", usccb: "2timothy" },
    "티토": { english: "Titus", usccb: "titus" },
    "티토서": { english: "Titus", usccb: "titus" },
    "필레몬": { english: "Philemon", usccb: "philemon" },
    "필레": { english: "Philemon", usccb: "philemon" },
    "히브리": { english: "Hebrews", usccb: "hebrews" },
    "히브리서": { english: "Hebrews", usccb: "hebrews" },
    // Catholic Epistles
    "야고보": { english: "James", usccb: "james" },
    "야고": { english: "James", usccb: "james" },
    "1베드로": { english: "1 Peter", usccb: "1peter" },
    "베드로1서": { english: "1 Peter", usccb: "1peter" },
    "베드로 1서": { english: "1 Peter", usccb: "1peter" },
    "2베드로": { english: "2 Peter", usccb: "2peter" },
    "베드로2서": { english: "2 Peter", usccb: "2peter" },
    "베드로 2서": { english: "2 Peter", usccb: "2peter" },
    "1요한": { english: "1 John", usccb: "1john" },
    "요한1서": { english: "1 John", usccb: "1john" },
    "요한 1서": { english: "1 John", usccb: "1john" },
    "2요한": { english: "2 John", usccb: "2john" },
    "요한2서": { english: "2 John", usccb: "2john" },
    "요한 2서": { english: "2 John", usccb: "2john" },
    "3요한": { english: "3 John", usccb: "3john" },
    "요한3서": { english: "3 John", usccb: "3john" },
    "요한 3서": { english: "3 John", usccb: "3john" },
    "유다": { english: "Jude", usccb: "jude" },
    "유다서": { english: "Jude", usccb: "jude" },
    // Revelation
    "요한묵시록": { english: "Revelation", usccb: "revelation" },
    "묵시록": { english: "Revelation", usccb: "revelation" },
    "묵시": { english: "Revelation", usccb: "revelation" },
};
/** Korean verse part markers to English */
const KOREAN_PART_MARKERS = {
    "ㄱ": "a",
    "ㄴ": "b",
    "ㄷ": "c",
    "ㄹ": "d",
    "ㅁ": "e",
};
/**
 * Extract book name from 매일미사 source field.
 * Examples:
 *   "사무엘기 하권의 말씀입니다." → "사무엘하"
 *   "민수기의 말씀입니다." → "민수기"
 *   "마태오가 전한 거룩한 복음입니다." → "마태오"
 *   "사도 바오로의 로마서 말씀입니다." → "로마"
 *   "에제키엘 예언서의 말씀입니다." → "에제키엘"
 */
export function extractBookFromSource(source) {
    if (!source)
        return null;
    // Pattern: "X기 하권/상권의 말씀입니다" (Samuel, Kings, Chronicles, Maccabees)
    const volumeMatch = source.match(/([가-힣]+기)\s*(상권|하권)/);
    if (volumeMatch) {
        const book = volumeMatch[1];
        const volume = volumeMatch[2];
        // Map "상권" to "상", "하권" to "하" and combine
        if (volume === "상권")
            return book.replace(/기$/, "") + "상";
        if (volume === "하권")
            return book.replace(/기$/, "") + "하";
    }
    // Pattern: "X가 전한 거룩한 복음입니다" (Gospels)
    const gospelMatch = source.match(/([가-힣]+)가\s*전한\s*거룩한\s*복음/);
    if (gospelMatch) {
        return gospelMatch[1];
    }
    // Pattern: "사도 바오로의 Xㅅㅓ 말씀입니다" (Pauline Epistles)
    // Handles: 로마서, 코린토 1서, 코린토 2서, 티모테오1서, 티토서, etc.
    const epistleMatch = source.match(/사도\s*바오로의\s*([가-힣]+(?:\s*\d+)?서?)\s*말씀/);
    if (epistleMatch) {
        // Handle "코린토 2서" -> "코린토2서", "티모테오1서" -> "티모테오1서"
        let book = epistleMatch[1].replace(/\s+/g, "");
        // If ends with a number but no 서, add it back (e.g. 코린토2 -> 코린토2서 not needed, just number)
        // Actually the pattern captures X서 or X N서 - normalize spaces between name and number
        return book;
    }
    // Pattern: "X 예언서의 말씀입니다" (Prophets)
    const prophetMatch = source.match(/([가-힣]+)\s*예언서의?\s*말씀/);
    if (prophetMatch) {
        return prophetMatch[1];
    }
    // Pattern: "X기의 말씀입니다" or "X서의 말씀입니다" (Generic books)
    const genericMatch = source.match(/([가-힣]+(?:기|서))의?\s*말씀/);
    if (genericMatch) {
        return genericMatch[1];
    }
    // Pattern: "사도행전의 말씀입니다"
    const actsMatch = source.match(/(사도행전)의?\s*말씀/);
    if (actsMatch) {
        return actsMatch[1];
    }
    return null;
}
/**
 * Combine book name from source field with ref to create a full citation.
 * @param source - The source field, e.g., "사무엘기 하권의 말씀입니다."
 * @param ref - The ref field, e.g., "7,1-5.8ㄷ-12.14ㄱ.16"
 * @returns Full citation like "사무엘하 7,1-5.8ㄷ-12.14ㄱ.16"
 */
export function buildCitationFromSourceAndRef(source, ref) {
    const book = extractBookFromSource(source);
    if (!book || !ref)
        return null;
    return `${book} ${ref}`;
}
/**
 * Convert Korean verse notation to English.
 * Examples:
 *   "2-7.15-17ㄱ" -> "2-7, 15-17a"
 *   "1ㄴ-5" -> "1b-5"
 *   "3.6-8" -> "3, 6-8"
 */
export function convertVerseNotation(korean) {
    if (!korean)
        return "";
    let result = korean.trim();
    // Replace Korean part markers with English
    for (const [ko, en] of Object.entries(KOREAN_PART_MARKERS)) {
        result = result.replace(new RegExp(ko, "g"), en);
    }
    // Replace period (verse separator) with comma-space
    // But not if it's part of a decimal number (shouldn't happen in verse refs)
    result = result.replace(/\.(?=\d)/g, ", ");
    // Replace Korean comma if present
    result = result.replace(/，/g, ", ");
    // Normalize spaces around hyphens
    result = result.replace(/\s*-\s*/g, "-");
    // Add space after commas if missing
    result = result.replace(/,(?!\s)/g, ", ");
    return result.trim();
}
/**
 * Parse a Korean citation and convert to English.
 * Handles formats like:
 *   "민수 24,2-7.15-17ㄱ"
 *   "시편 23(24),1-6"
 *   "마태오 5,1-12ㄱ"
 */
export function parseKoreanCitation(citation) {
    const original = citation.trim();
    if (!original) {
        return { success: false, original, error: "Empty citation" };
    }
    // Try to match book name + chapter,verses or chapter:verses
    // Korean format: "책이름 장,절" or "책이름 장,절-절"
    // Also handle Psalm format with parentheses: "시편 23(24),1-6"
    // Remove any source prefix like "▥ " or "✠ "
    let cleaned = original.replace(/^[▥✠]\s*/, "").trim();
    // Pattern: BookName Chapter,Verses or BookName Chapter:Verses
    // Also handle "(alternate)" numbering in Psalms
    // Handle book names with digits like "코린토2서", "1코린토", "열왕1서"
    // The key is to match book names ending in 서/기/편 that contain digits
    const match = cleaned.match(/^([가-힣]+(?:\d+)?(?:서|기)?|[0-9][가-힣]+)\s+(\d+)(?:\s*\([^)]+\))?\s*[,:]?\s*(.*)$/);
    if (!match) {
        return { success: false, original, error: "Could not parse citation format" };
    }
    const [, bookPart, chapterStr, versesPart] = match;
    const bookName = bookPart.trim();
    const chapter = parseInt(chapterStr, 10);
    // Look up the book
    const bookInfo = KOREAN_TO_ENGLISH_BOOKS[bookName];
    if (!bookInfo) {
        return {
            success: false,
            original,
            error: `Unknown book: ${bookName}`
        };
    }
    const versesEnglish = convertVerseNotation(versesPart);
    // Build English citation
    const fullEnglish = versesEnglish
        ? `${bookInfo.english} ${chapter}:${versesEnglish}`
        : `${bookInfo.english} ${chapter}`;
    // Build USCCB link (links to chapter)
    const usccbLink = `https://bible.usccb.org/bible/${bookInfo.usccb}/${chapter}`;
    return {
        success: true,
        original,
        parsed: {
            book: bookName,
            bookEnglish: bookInfo.english,
            usccbSlug: bookInfo.usccb,
            chapter,
            verses: versesEnglish,
            fullEnglish,
            usccbLink,
        },
    };
}
/**
 * Parse a Korean Psalm citation.
 * Korean uses Hebrew numbering (same as English lectionaries).
 * Format: "시편 23(24),1-6" where (24) is Septuagint numbering (ignored)
 */
export function parsePsalmCitation(citation) {
    const original = citation.trim();
    // Check if it's a Psalm
    if (!original.startsWith("시편")) {
        return parseKoreanCitation(citation);
    }
    // Remove "시편 " prefix
    let rest = original.replace(/^시편\s*/, "").trim();
    // Extract chapter number, handling (Septuagint) numbering
    // Format: "23(24),1-6" or "23,1-6" or just "23"
    const psalmMatch = rest.match(/^(\d+)(?:\s*\([^)]+\))?\s*[,:]?\s*(.*)$/);
    if (!psalmMatch) {
        return { success: false, original, error: "Could not parse Psalm format" };
    }
    const [, chapterStr, versesPart] = psalmMatch;
    const chapter = parseInt(chapterStr, 10);
    const versesEnglish = convertVerseNotation(versesPart);
    const fullEnglish = versesEnglish
        ? `Psalm ${chapter}:${versesEnglish}`
        : `Psalm ${chapter}`;
    const usccbLink = `https://bible.usccb.org/bible/psalms/${chapter}`;
    return {
        success: true,
        original,
        parsed: {
            book: "시편",
            bookEnglish: "Psalm",
            usccbSlug: "psalms",
            chapter,
            verses: versesEnglish,
            fullEnglish,
            usccbLink,
        },
    };
}
/**
 * Smart citation parser that handles both regular citations and Psalms.
 */
export function parseAndConvertCitation(citation) {
    const trimmed = citation.trim();
    if (trimmed.startsWith("시편") || trimmed.match(/^[▥✠]?\s*시편/)) {
        return parsePsalmCitation(trimmed.replace(/^[▥✠]\s*/, ""));
    }
    return parseKoreanCitation(trimmed);
}
