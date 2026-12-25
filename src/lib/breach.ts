export async function sha1(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

/**
 * How many known breaches contain this password. Uses the Have I Been Pwned range API:
 * only the first 5 characters of the hash are sent, and the match happens here.
 */
export async function breachCount(password: string, get: typeof fetch = fetch): Promise<number> {
  const hash = await sha1(password);
  const response = await get(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { headers: { "Add-Padding": "true" } });
  if (!response.ok) throw new Error(`Lookup failed (${response.status})`);
  const line = (await response.text()).split("\n").find((l) => l.startsWith(hash.slice(5)));
  return line ? Number(line.split(":")[1]) : 0;
}
