export function formatMonth(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

export function normalizeMonth(value: string) {
  return /^\d{4}-\d{2}$/.test(value) ? value : formatMonth();
}

export function normalizeYear(value: string) {
  if (/^\d{4}$/.test(value)) return value;
  const safe = normalizeMonth(value);
  return safe.split('-')[0];
}

export function dateFromMonth(month: string) {
  return `${normalizeMonth(month)}-01`;
}

export function monthFromDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatMonth();
  return value.slice(0, 7);
}

export function getMonthParts(value: string) {
  const safe = normalizeMonth(value);
  const [year, month] = safe.split('-');
  return { year, month };
}

export function buildMonth(year: string, month: string) {
  return `${year}-${month}`;
}

export function localDateKey(value: string) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function startOfMonth(month: string) {
  const safeMonth = normalizeMonth(month);
  const [year, monthPart] = safeMonth.split('-').map(Number);
  const start = new Date(year, monthPart - 1, 1, 0, 0, 0, 0);
  return start.toISOString();
}

export function endOfMonth(month: string) {
  const safeMonth = normalizeMonth(month);
  const [year, monthPart] = safeMonth.split('-').map(Number);
  const end = new Date(year, monthPart, 1, 0, 0, 0, 0);
  return end.toISOString();
}

export function startOfYear(value: string) {
  const year = Number(normalizeYear(value));
  const start = new Date(year, 0, 1, 0, 0, 0, 0);
  return start.toISOString();
}

export function endOfYear(value: string) {
  const year = Number(normalizeYear(value));
  const end = new Date(year + 1, 0, 1, 0, 0, 0, 0);
  return end.toISOString();
}
