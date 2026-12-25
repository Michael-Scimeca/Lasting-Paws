/**
 * One spreadsheet cell.
 *
 * Excel, Numbers and Sheets run a cell that starts with one of these as a
 * formula, and several of ours hold whatever a customer typed into the order
 * form. The leading apostrophe is how a spreadsheet marks a cell as plain
 * text; it is not shown when the file is opened.
 */
export function csvCell(v: unknown): string {
  if (v === undefined || v === null) return "";
  if (typeof v === "number") return String(v);
  const raw = String(v);
  const s = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(header: string[], rows: unknown[][]): string {
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}
