import { wordlist } from "@scure/bip39/wordlists/english.js";

/** A random whole number from 0 to max - 1, without favouring the low numbers */
export function randomInt(max: number): number {
  const limit = Math.floor(2 ** 32 / max) * max;
  const box = new Uint32Array(1);
  do crypto.getRandomValues(box); while (box[0] >= limit);
  return box[0] % max;
}

export function passphrase(words: number, separator = "-", capitalize = false) {
  const picked = Array.from({ length: words }, () => wordlist[randomInt(wordlist.length)]);
  return {
    value: picked.map((w) => (capitalize ? w[0].toUpperCase() + w.slice(1) : w)).join(separator),
    bits: Math.round(words * Math.log2(wordlist.length)),
  };
}

export const SETS = { lower: "abcdefghijklmnopqrstuvwxyz", upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", digits: "0123456789", symbols: "!@#$%^&*()-_=+[]{};:,.?" };

export function password(length: number, use: (keyof typeof SETS)[]) {
  const chosen = use.length ? use : (["lower"] as (keyof typeof SETS)[]);
  const all = chosen.map((k) => SETS[k]).join("");
  let value = "";
  // Retry until every chosen kind appears, which keeps each result equally likely
  do value = Array.from({ length }, () => all[randomInt(all.length)]).join("");
  while (length >= chosen.length && !chosen.every((k) => [...value].some((c) => SETS[k].includes(c))));
  return { value, bits: Math.round(length * Math.log2(all.length)) };
}
