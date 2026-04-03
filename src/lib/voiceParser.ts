/**
 * voiceParser.ts
 * Smart parser for voice transcript → structured ledger entry
 * Supports: English, Roman Urdu, and Arabic-script Urdu (from ur-PK recognition)
 */

export interface ParsedEntry {
  name: string;
  amount: number | null;
  type: 'income' | 'debt' | null;
  confidence: 'high' | 'medium' | 'low';
}

// ─── Amount: Number Word Mappings ──────────────────────────────────────────────

/** Compound patterns must be checked BEFORE single words (longest-match first) */
const compoundNumberPatterns: [RegExp, number][] = [
  [/\b(do|2)\s*lakh\b/i, 200000],
  [/\bek\s*lakh\b/i, 100000],
  [/\bpanch\s*hazaar\b|\bpanch\s*hazar\b|\b5\s*hazaar\b/i, 5000],
  [/\bchar\s*hazaar\b|\b4\s*hazaar\b/i, 4000],
  [/\bteen\s*hazaar\b|\b3\s*hazaar\b/i, 3000],
  [/\bdo\s*hazaar\b|\b2\s*hazaar\b/i, 2000],
  [/\bek\s*hazaar\b|\b1\s*hazaar\b/i, 1000],
  // Urdu Arabic script compounds
  [/پانچ\s*ہزار/, 5000],
  [/چار\s*ہزار/, 4000],
  [/تین\s*ہزار/, 3000],
  [/دو\s*ہزار/, 2000],
  [/ایک\s*ہزار/, 1000],
];

const singleNumberPatterns: [RegExp, number][] = [
  [/\blakh\b/i, 100000],
  [/\bpanso\b|\bpancho\b|\bpachso\b/i, 500],
  [/\bhazaar\b|\bhazar\b/i, 1000],
  [/\bsau\b|\bso\b/i, 100],
  [/\bpachas\b|\bpackas\b|\bpachass\b/i, 50],
  [/\bchalis\b|\bchaalees\b/i, 40],
  [/\btees\b/i, 30],
  [/\bpacheese\b|\bpacheees\b/i, 25],
  [/\bbees\b/i, 20],
  [/\bpandrah\b|\bpandra\b/i, 15],
  [/\bdas\b/i, 10],
  [/\bnau\b/i, 9],
  [/\baath\b/i, 8],
  [/\bsaat\b|\bsat\b/i, 7],
  [/\bchhe\b|\bchay\b|\bchha\b/i, 6],
  [/\bpanch\b/i, 5],
  [/\bchar\b/i, 4],
  [/\bteen\b/i, 3],
  [/\bdo\b/i, 2],
  [/\bek\b/i, 1],
  // Urdu Arabic script singles
  [/پانچ\s*سو/, 500],
  [/ہزار/, 1000],
  [/سو/, 100],
  [/پچاس/, 50],
  [/بیس/, 20],
  [/دس/, 10],
];

// ─── Transaction Type Detection ────────────────────────────────────────────────

const incomePatterns: RegExp[] = [
  /\b(received|paid me|paid back|got|collected|returned|wapas)\b/i,
  /\b(aaya|aai|aya|mila|mili|wapas\s*aaya|wapis)\b/i,
  /آیا|ملا|وصول|واپس/,
];

const debtPatterns: RegExp[] = [
  /\b(credit|loan|debt|lent|give credit|borrowed|owes)\b/i,
  /\b(udhar|udhaar|dena|diya|qarz|baki|udhar\s*diya)\b/i,
  /ادھار|قرض/,
];

// ─── Name Cleaning Patterns ────────────────────────────────────────────────────

/** These patterns will be stripped from the transcript before extracting name */
const stripForNamePatterns: RegExp[] = [
  // Plain digits and comma-separated numbers
  /\d[\d,.]*/g,
  // Compound Urdu number words (strip after compound detection)
  /\b(ek|do|teen|char|panch|chhe|chha|chay|sat|saat|aath|nau|das|bees|pachees|tees|chalis|pachas|sau|so|panso|pancho|hazaar|hazar|lakh|pandrah|pandra)\b/gi,
  // Income / debt keywords
  /\b(received|paid|got|collected|returned|wapas|aaya|aai|aya|mila|mili|wapis)\b/gi,
  /\b(credit|loan|debt|lent|borrowed|owes|udhar|udhaar|dena|diya|qarz|baki)\b/gi,
  // Urdu Arabic script noise
  /آیا|ملا|وصول|واپس|ادھار|قرض|پانچ|سو|ہزار|پچاس|بیس|دس/g,
  // Common connectors/filler
  /\b(ka|ki|ke|ne|ko|se|par|mein|hai|tha|the|ko|yeh|woh|aur|bhi)\b/gi,
  // Punctuation
  /[,،.!?؟'"]/g,
];

// ─── Core Parsing Functions ────────────────────────────────────────────────────

function extractAmount(text: string): number | null {
  // 1. Plain digits (most reliable) — handle formats: 500, 1,500, 1.5k
  const digitMatch = text.match(/(?<!\w)(\d[\d,]*(?:\.\d+)?)\s*k\b/i);
  if (digitMatch) return Math.round(parseFloat(digitMatch[1].replace(/,/g, '')) * 1000);

  const plainDigit = text.match(/(?<!\w)\d[\d,]*(?!\.\d)/);
  if (plainDigit) return parseInt(plainDigit[0].replace(/,/g, ''), 10);

  // 2. Compound number words (e.g., "do hazaar", "panch hazaar")
  for (const [pattern, value] of compoundNumberPatterns) {
    if (pattern.test(text)) return value;
  }

  // 3. Single number words (e.g., "hazaar", "panso", "sau")
  for (const [pattern, value] of singleNumberPatterns) {
    if (pattern.test(text)) return value;
  }

  return null;
}

function detectType(text: string): 'income' | 'debt' | null {
  for (const pattern of incomePatterns) {
    if (pattern.test(text)) return 'income';
  }
  for (const pattern of debtPatterns) {
    if (pattern.test(text)) return 'debt';
  }
  return null;
}

function extractName(text: string): string {
  let cleaned = text;

  for (const pattern of stripForNamePatterns) {
    cleaned = cleaned.replace(pattern, ' ');
  }

  // Normalize whitespace
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  // Split and take first 1-2 meaningful words (names are usually at start)
  const words = cleaned
    .split(' ')
    .map((w) => w.trim())
    .filter((w) => w.length > 1);

  // Capitalize first letter of each word
  const nameWords = words.slice(0, 2).map(
    (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
  );

  return nameWords.join(' ');
}

// ─── Public API ─────────────────────────────────────────────────────────────--

/**
 * Parse a raw voice transcript into a structured ledger entry.
 *
 * Examples:
 *   "Ali 500 udhar"         → { name: "Ali", amount: 500, type: "debt" }
 *   "Ahmed panso aaya"      → { name: "Ahmed", amount: 500, type: "income" }
 *   "Usman do hazaar credit"→ { name: "Usman", amount: 2000, type: "debt" }
 *   "Murtaza 1000 received" → { name: "Murtaza", amount: 1000, type: "income" }
 */
export function parseVoiceInput(transcript: string): ParsedEntry {
  if (!transcript.trim()) {
    return { name: '', amount: null, type: null, confidence: 'low' };
  }

  const amount = extractAmount(transcript);
  const type = detectType(transcript);
  const name = extractName(transcript);

  const detected = [name, amount !== null, type].filter(Boolean).length;
  const confidence: ParsedEntry['confidence'] =
    detected === 3 ? 'high' : detected === 2 ? 'medium' : 'low';

  return { name, amount, type, confidence };
}
