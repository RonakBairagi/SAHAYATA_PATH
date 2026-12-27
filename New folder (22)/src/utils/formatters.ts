import { Language, LocalizedText } from '../types/scheme.js';

export function tLoc(text: LocalizedText | undefined, lang: Language): string {
  if (!text) return '';
  return text[lang] || text.en || '';
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatVerifiedDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function containsSensitiveNumber(text: string): boolean {
  // Flags Aadhaar-like 12-digit patterns or long bank account numbers
  return /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(text) || /\b\d{11,18}\b/.test(text);
}
