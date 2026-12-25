import { useState } from "react";
import { breachCount } from "./lib/breach";
import { passphrase, password, SETS } from "./lib/generate";
import { crackTime, strength } from "./lib/strength";
import { Shell } from "./ui";

const TONE = ["text-bad", "text-bad", "text-warn", "text-good", "text-good"];
type Kind = keyof typeof SETS;

function Checker() {
  const [value, setValue] = useState("");
  const [visible, setVisible] = useState(false);
  const [breach, setBreach] = useState<{ text: string; tone: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const result = strength(value);

  async function lookup() {
    setBusy(true);
    try {
      const n = await breachCount(value);
      setBreach(n
        ? { text: `Found ${n.toLocaleString("en-CA")} times in known breaches. Don't use it.`, tone: "text-bad" }
        : { text: "Not found in known breaches.", tone: "text-good" });
    } catch {
      setBreach({ text: "The breach service couldn't be reached, so this password is unchecked.", tone: "text-warn" });
    }
    setBusy(false);
  }

  return (
    <section className="card space-y-3">
      <h2 className="text-lg font-semibold">Check a password</h2>
      <div className="flex gap-2">
        <input aria-label="Password to check" type={visible ? "text" : "password"} autoComplete="off" spellCheck={false} className="input" value={value}
          onChange={(e) => { setValue(e.target.value); setBreach(null); }} />
        <button className="btn" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? "Hide" : "Show"}</button>
      </div>
      {value && (
        <>
          <p aria-live="polite"><span className={`text-xl font-semibold ${TONE[result.score]}`}>{result.label}</span> <span className="text-sm text-muted">about {result.bits} bits</span></p>
          <meter className="h-3 w-full" min={0} max={100} low={40} high={60} optimum={100} value={result.bits} aria-label="Strength in bits" />
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 text-sm">
            <dt className="text-muted">Online attack, 100 guesses a second</dt><dd>{crackTime(result.bits, 100)}</dd>
            <dt className="text-muted">Stolen database, 10 billion a second</dt><dd>{crackTime(result.bits, 1e10)}</dd>
          </dl>
          <ul className="list-disc pl-5 text-sm">{result.tips.map((t) => <li key={t}>{t}</li>)}</ul>
          <button className="btn" disabled={busy} onClick={lookup}>{busy ? "Checking..." : "Check known breaches"}</button>
          {breach && <p role="status" className={breach.tone}>{breach.text}</p>}
          <p className="text-xs text-muted">Only the first 5 characters of a hash of your password are sent to Have I Been Pwned. The password stays here.</p>
        </>
      )}
    </section>
  );
}

function Generator() {
  const [mode, setMode] = useState<"phrase" | "random">("phrase");
  const [words, setWords] = useState(6);
  const [length, setLength] = useState(20);
  const [capitalize, setCapitalize] = useState(false);
  const [kinds, setKinds] = useState<Kind[]>(["lower", "upper", "digits", "symbols"]);
  const [out, setOut] = useState(() => passphrase(6));
  const [status, setStatus] = useState("");

  function make(next: { mode?: "phrase" | "random"; words?: number; length?: number; capitalize?: boolean; kinds?: Kind[] } = {}) {
    const s = { mode, words, length, capitalize, kinds, ...next };
    setMode(s.mode); setWords(s.words); setLength(s.length); setCapitalize(s.capitalize); setKinds(s.kinds);
    setOut(s.mode === "phrase" ? passphrase(s.words, "-", s.capitalize) : password(s.length, s.kinds));
    setStatus("");
  }

  return (
    <section className="card space-y-3">
      <h2 className="text-lg font-semibold">Generate one</h2>
      <div className="flex gap-2">
        {(["phrase", "random"] as const).map((m) => (
          <button key={m} className={`btn ${mode === m ? "btn-primary" : ""}`} aria-pressed={mode === m} onClick={() => make({ mode: m })}>
            {m === "phrase" ? "Passphrase" : "Random characters"}
          </button>
        ))}
      </div>
      <output className="block rounded bg-page p-3 font-mono break-all">{out.value}</output>
      <p className="text-sm text-muted">{out.bits} bits of randomness</p>
      {mode === "phrase" ? (
        <div className="space-y-2 text-sm">
          <label className="block">Words: {words}<input type="range" className="block w-full" min={4} max={10} value={words} onChange={(e) => make({ words: +e.target.value })} /></label>
          <label className="flex gap-2"><input type="checkbox" checked={capitalize} onChange={(e) => make({ capitalize: e.target.checked })} />Capital letters</label>
        </div>
      ) : (
        <div className="space-y-2 text-sm">
          <label className="block">Length: {length}<input type="range" className="block w-full" min={8} max={64} value={length} onChange={(e) => make({ length: +e.target.value })} /></label>
          <div className="flex flex-wrap gap-4">
            {(Object.keys(SETS) as Kind[]).map((k) => (
              <label key={k} className="flex gap-2 capitalize">
                <input type="checkbox" checked={kinds.includes(k)} disabled={kinds.length === 1 && kinds[0] === k}
                  onChange={() => make({ kinds: kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k] })} />{k}
              </label>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn" onClick={() => make()}>New one</button>
        <button className="btn" onClick={() => navigator.clipboard.writeText(out.value).then(() => setStatus("Copied"), () => setStatus("Couldn't copy"))}>Copy</button>
        <span role="status" className="text-sm text-muted">{status}</span>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <Shell title="PassKit" tagline="Check how strong a password is, see if it has leaked, and make a better one.">
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Checker />
        <Generator />
      </div>
    </Shell>
  );
}
