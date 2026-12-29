/** Small helper classes without state. */
"use strict";

class DateUtil {
  static MONTHS_SHORT = ["Ιαν", "Φεβ", "Μαρ", "Απρ", "Μάι", "Ιούν", "Ιούλ", "Αύγ", "Σεπ", "Οκτ", "Νοε", "Δεκ"];

  static pad = n => String(n).padStart(2, "0");
  /** Date -> "YYYY-MM-DD" */
  static format = d => d.getFullYear() + "-" + DateUtil.pad(d.getMonth() + 1) + "-" + DateUtil.pad(d.getDate());
  /** "YYYY-MM-DD" -> Date (noon, to avoid daylight-saving surprises) */
  static parse = s => new Date(s + "T12:00:00");
  static today = () => DateUtil.format(new Date());

  static addDays = (s, n) => { const d = DateUtil.parse(s); d.setDate(d.getDate() + n); return DateUtil.format(d); };
  /** Last day of a period that starts on `s` and lasts `n` months (e.g. 1 Jan + 1 month -> 31 Jan). */
  static periodEnd = (s, n) => {
    const d = DateUtil.parse(s), day = d.getDate();
    d.setMonth(d.getMonth() + n);
    if (d.getDate() !== day) d.setDate(0);
    return DateUtil.addDays(DateUtil.format(d), -1);
  };
  static diffDays = (a, b) => Math.round((DateUtil.parse(a) - DateUtil.parse(b)) / 864e5);
  /** "2026-04-12" -> "12/04/2026" */
  static display = s => s ? s.split("-").reverse().join("/") : "—";

  /** The last n month keys ("YYYY-MM"), oldest first. */
  static lastMonthKeys = n => {
    const keys = [], d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (n - 1));
    for (let i = 0; i < n; i++) { keys.push(d.getFullYear() + "-" + DateUtil.pad(d.getMonth() + 1)); d.setMonth(d.getMonth() + 1); }
    return keys;
  };
  static endOfMonth = key => DateUtil.format(new Date(+key.slice(0, 4), +key.slice(5), 0));
  static monthLabel = key => DateUtil.MONTHS_SHORT[+key.slice(5) - 1];
}

class Money {
  /** Rounds to cents, so sums of decimals compare correctly. */
  static round = n => Math.round((+n || 0) * 100) / 100;
  static euro = n => (+n || 0).toLocaleString("el-GR", { style: "currency", currency: "EUR" });
}

class Csv {
  /** Quotes a cell. Text that a spreadsheet would run as a formula is prefixed with an apostrophe. */
  static cell = v => {
    const text = String(v ?? ""), risky = typeof v !== "number" && /^[=+\-@\t\r]/.test(text);
    return '"' + (risky ? "'" : "") + text.replace(/"/g, '""') + '"';
  };
  static row = cells => cells.map(Csv.cell).join(";");
}

class Html {
  static ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  static esc = s => String(s ?? "").replace(/[&<>"']/g, c => Html.ESCAPES[c]);
  /** Lower case without accents, for searching Greek names. */
  static searchable = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  static badge = (text, cssClass) => `<span class="b ${cssClass || ""}">${text}</span>`;
}
