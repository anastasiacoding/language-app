// Spell out numbers that speech recognition writes as digits ("quinze" → "15", "fifteen" → "15"),
// so answers can be compared with the words they stand for.

const FR = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
const FR_TENS: Record<number, string> = { 2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante" };

function fr(n: number): string {
  if (n <= 16) return FR[n];
  if (n < 20) return "dix-" + FR[n - 10];
  if (n < 70) {
    const t = Math.floor(n / 10), u = n % 10;
    return FR_TENS[t] + (u === 0 ? "" : u === 1 ? " et un" : "-" + FR[u]);
  }
  if (n < 80) return "soixante" + (n === 71 ? " et onze" : "-" + fr(n - 60));
  if (n === 80) return "quatre-vingts";
  if (n < 100) return "quatre-vingt-" + fr(n - 80);
  if (n === 100) return "cent";
  if (n < 1000) {
    const h = Math.floor(n / 100), r = n % 100;
    return (h === 1 ? "cent" : FR[h] + " cent" + (r ? "" : "s")) + (r ? " " + fr(r) : "");
  }
  return String(n);
}

const EN = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function en(n: number): string {
  if (n < 20) return EN[n];
  if (n < 100) return EN_TENS[Math.floor(n / 10)] + (n % 10 ? "-" + EN[n % 10] : "");
  if (n < 1000) return EN[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + en(n % 100) : "");
  return String(n);
}

/** "15" → "quinze" / "fifteen". "1,5" or "1.5" heard for a spoken number is read as 15. */
export function spellNumbers(text: string, lang: "fr" | "en"): string {
  return text
    .replace(/(\d)[.,](\d)/g, "$1$2")
    .replace(/\d+/g, (d) => {
      const n = parseInt(d, 10);
      return n < 1000 ? (lang === "fr" ? fr(n) : en(n)) : d;
    });
}
