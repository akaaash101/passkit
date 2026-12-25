import { describe, expect, it } from "vitest";
import { breachCount, sha1 } from "./breach";
import { passphrase, password, randomInt, SETS } from "./generate";
import { crackTime, strength } from "./strength";

describe("strength", () => {
  it("sees through common passwords and swapped letters", () => {
    expect(strength("password").score).toBe(0);
    expect(strength("P@ssw0rd2024").score).toBeLessThanOrEqual(1);
  });
  it("penalises runs and repeats", () => {
    expect(strength("abcdefgh").bits).toBeLessThan(strength("hqzmvkrt").bits);
    expect(strength("aaaaaaaaaaaa").score).toBe(0);
  });
  it("rates a long random password highly", () => {
    expect(strength("vT9#qLm2!xRz8@Kd").score).toBe(4);
  });
  it("words crack times", () => {
    expect(crackTime(10, 1e10)).toBe("less than a second");
    expect(crackTime(128, 1e10)).toBe("more than a billion years");
  });
});

describe("breachCount", () => {
  it("sends only five characters of the hash", async () => {
    const hash = await sha1("password");
    let asked = "";
    const fake = (async (url: string) => {
      asked = url;
      return new Response(`ABC:1\r\n${hash.slice(5)}:42\r\n`);
    }) as typeof fetch;
    expect(await breachCount("password", fake)).toBe(42);
    expect(asked.endsWith(`/range/${hash.slice(0, 5)}`)).toBe(true);
  });
  it("reports a failed lookup instead of saying it is safe", async () => {
    const down = (async () => new Response("", { status: 503 })) as typeof fetch;
    await expect(breachCount("x", down)).rejects.toThrow("503");
  });
});

describe("generate", () => {
  it("stays in range", () => {
    for (let i = 0; i < 200; i++) expect(randomInt(7)).toBeLessThan(7);
  });
  it("includes every chosen kind", () => {
    const p = password(12, ["lower", "digits"]).value;
    expect(p).toHaveLength(12);
    expect([...p].some((c) => SETS.digits.includes(c))).toBe(true);
    expect([...p].every((c) => (SETS.lower + SETS.digits).includes(c))).toBe(true);
  });
  it("builds passphrases", () => {
    const p = passphrase(6);
    expect(p.value.split("-")).toHaveLength(6);
    expect(p.bits).toBe(66);
  });
});
