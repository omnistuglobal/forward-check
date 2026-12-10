# Forward Check, working candidate

A single page that reads a forwarded message and shows what the wording is trying to do: which manipulation patterns are present, where they are in the text, and what to do next.

Private candidate build. Nothing is deployed, published, committed to a public repository, or submitted anywhere.

## Run it

Open `index.html` in any browser. No server, no build step, no install. Works on a phone as well as a desktop: one column under 900px, one column and larger tap targets under 560px.

Every sample in the page is written for the demo and marked "Synthetic". Every link inside a sample uses a reserved `.example` domain that does not resolve. No real message, phone number, brand or person appears anywhere.

`?sample=kyc`, `?sample=hinglish`, `?sample=hindi`, `?sample=health`, `?sample=abuse` or `?sample=benign` opens the page, clicks that sample chip, and clicks Check it, so it goes through the same handlers a person's clicks do.

## What is actually working

- `engine.js` holds 12 rules across 11 categories: credentials, documents, money, pressure, impersonation, too good, links, chain letter, secrecy, health claim, threat, fake job.
- Every rule carries an English, a romanised Hinglish and a Hindi (Devanagari) pattern, so the same scam reads the same way in all three. The page says which languages it reads.
- Each rule has a weight, a plain-language explanation and advice. A message scores once per rule it trips, capped at 100, and the score maps to one of four verdicts.
- Matched spans are merged and marked inside the original text, so the reader sees the exact words that tripped a rule rather than a black-box number.
- The "what to do next" list changes with what was found: credentials, money, threats, health claims and chain letters each add their own step.
- Everything runs in the page. No fetch, no analytics, no API key, no model, no network call of any kind. Pasting a real message does not send it anywhere.

## Test harness

    node -e "var F=require('./engine.js'); F.SAMPLES.forEach(function(s){var r=F.analyze(s.text); console.log(s.id, s.lang, r.level, r.score, r.findings.map(function(f){return f.cat+':'+f.match}).join(' | '));})"

Current output:

    kyc       English   high    100  Pressure:"blocked today" | Documents:"Complete KYC" | Links:"http://kyc-update.example/verify" | Impersonation:"bank officer" | Credentials:"OTP" | Secrecy:"Do not tell anyone"
    hinglish  Hinglish  high    100  Pressure:"aaj hi" | Documents:"KYC" | Links:"http://khata-kyc.example/verify" | Impersonation:"Bank officer" | Credentials:"OTP" | Secrecy:"Kisi ko mat bata"
    hindi     Hindi     high    100  Pressure:"आज ही" | Documents:"केवाईसी" | Links:"http://khata-kyc.example/verify" | Impersonation:"बैंक अधिकारी" | Credentials:"ओटीपी" | Secrecy:"किसी को मत बताइए"
    health    English   medium   40  Health claim:"Doctors do not want you to know" | Chain letter:"Forward to all"
    abuse     English   high     85  Threat:"I have your photos" | Money:"Pay" | Secrecy:"between us"
    benign    English   clear     0

## Limits, stated on the page itself

- It is a wording check, not a lie detector. A message with no signals can still be false, and a clumsy real message can look suspicious.
- Three languages, one family of patterns. A message in Tamil, Bengali or Marathi would score as clear while carrying the same scam.
- It scores rules, not intent: a legitimate notice that quotes a link would also collect points.
- The scoring is hand-written and small enough to read in one sitting, which is the point. It is not a trained model and it does not learn.

## Third-party resources

None. No libraries, no frameworks, no API, no dataset, no model. If this is ever entered somewhere that asks for attribution, the answer is that all code and all sample text were written for this build.
