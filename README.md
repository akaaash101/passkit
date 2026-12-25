# PassKit

Check how strong a password is, see whether it has appeared in a breach, and generate a better one. Runs in the browser.

## Features
- Strength estimate that accounts for common passwords, swapped letters, keyboard runs, repeats and years
- Crack time estimates for online and offline attacks
- Breach lookup through the [Have I Been Pwned](https://haveibeenpwned.com/Passwords) range API, sending only 5 characters of a SHA-1 hash
- Passphrases from the 2048-word BIP-39 English list, and random passwords, using `crypto.getRandomValues` without modulo bias

## Run it
```bash
npm install
npm run dev
```
`npm test` runs the tests. `npm run build` writes a static site to `dist/`.

## Limits
Strength is an estimate. A password that scores well can still be weak if it is reused or based on personal details.
