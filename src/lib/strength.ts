const COMMON = ["password", "123456", "123456789", "qwerty", "111111", "abc123", "letmein", "monkey", "dragon", "iloveyou", "admin", "welcome", "football", "sunshine", "princess", "trustno1"];
const SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "0123456789", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

export type Strength = { bits: number; label: "Very weak" | "Weak" | "Fair" | "Strong" | "Very strong"; score: 0 | 1 | 2 | 3 | 4; tips: string[] };

/** Characters that are part of a run like "abcd" or "4321" */
export function sequenceChars(password: string): number {
  const p = password.toLowerCase();
  const covered = new Set<number>();
  for (let i = 0; i + 4 <= p.length; i++) {
    const part = p.slice(i, i + 4);
    const reversed = [...part].reverse().join("");
    if (SEQUENCES.some((s) => s.includes(part) || s.includes(reversed))) for (let j = i; j < i + 4; j++) covered.add(j);
  }
  return covered.size;
}

export function strength(password: string): Strength {
  const tips: string[] = [];
  const pool = (/[a-z]/.test(password) ? 26 : 0) + (/[A-Z]/.test(password) ? 26 : 0) + (/\d/.test(password) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(password) ? 33 : 0);

  // Predictable characters add almost nothing, so take them out of the length
  let length = [...password].length;
  const sequences = sequenceChars(password);
  if (sequences) { length -= sequences - 1; tips.push("Avoid runs such as abcd, 1234 or qwerty."); }
  const repeats = [...password.matchAll(/(.)\1{2,}/g)].reduce((n, m) => n + m[0].length - 1, 0);
  if (repeats) { length -= repeats; tips.push("Avoid repeating one character."); }
  if (/(19|20)\d\d/.test(password)) { length -= 2; tips.push("Years are easy to guess."); }

  let bits = Math.max(0, length) * Math.log2(pool || 1);
  const plain = password.toLowerCase().replace(/[@4]/g, "a").replace(/0/g, "o").replace(/\$/g, "s").replace(/3/g, "e");
  const word = COMMON.find((c) => password.toLowerCase().includes(c) || plain.includes(c));
  if (word) {
    const extra = Math.max(0, password.length - word.length);
    bits = Math.min(bits, 10 + extra * 4);
    tips.push("It contains a very common password, even with swapped characters.");
  }
  if (password.length < 14) tips.push("Use at least 14 characters. A passphrase is easiest to remember.");

  const score = bits < 28 ? 0 : bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  return { bits: Math.round(bits), score, label: (["Very weak", "Weak", "Fair", "Strong", "Very strong"] as const)[score], tips };
}

export function crackTime(bits: number, guessesPerSecond: number): string {
  const seconds = 2 ** (bits - 1) / guessesPerSecond; // half the space on average
  if (seconds < 1) return "less than a second";
  const units: [number, string][] = [[31_557_600 * 1000, "thousand years"], [31_557_600, "years"], [86_400, "days"], [3600, "hours"], [60, "minutes"], [1, "seconds"]];
  if (seconds > 31_557_600 * 1e9) return "more than a billion years";
  const [size, name] = units.find(([s]) => seconds >= s)!;
  return `about ${Math.round(seconds / size).toLocaleString("en-CA")} ${name}`;
}
