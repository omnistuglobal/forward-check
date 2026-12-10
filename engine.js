/* Forward Check - signal engine.
   Runs entirely offline. No network, no API key, no message leaves the page.
   Rules cover English, romanised Hinglish and Hindi (Devanagari) wording. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.ForwardCheck = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var RULES = [
    { id: 'otp', cat: 'Credentials', w: 35,
      label: 'Asks for an OTP, PIN, password or card number',
      re: /\b(otp|one[- ]time password|pin code|cvv|card number|password|upi pin|aadhaar number)\b|\botp (bhejo|batao|share)|ओटीपी|पिन कोड|पासवर्ड|कार्ड नंबर/gi,
      advice: 'No bank, company or government office ever asks for an OTP, PIN or password. Treat a request for one as an attack.' },

    { id: 'money', cat: 'Money', w: 30,
      label: 'Asks you to pay, transfer or share bank details',
      re: /\b(pay|payment|transfer|send (rs|inr|money)|upi id|account number|ifsc|google pay|phonepe|paytm|deposit|processing fee|registration fee|\d{3,}\s*(rupaye|rupees|rs|inr)?\s*(bhejo|bhej do|transfer karo))\b|paise (bhejo|bhej do|transfer)|paisa bhejo|\bupi\b|खाता संख्या|पैसे भेज|पैसे भेजें|भुगतान करें|यूपीआई/gi,
      advice: 'Money sent on UPI or to an account is very hard to get back. Do not send anything before you have spoken to the person by phone.' },

    { id: 'urgency', cat: 'Pressure', w: 20,
      label: 'Pushes you to act immediately',
      re: /\b(urgent|immediately|right now|within \d+ (hours?|minutes?)|today itself|(blocked|suspended|deactivated|closed|frozen) (today|tonight|immediately)|last chance|final notice|expires today|before it is too late|act now)\b|\b(turant|aaj hi|abhi hi)\b|\b(jaldi|abhi) (karo|karein|kijiye|karna)\b|बंद हो जाएगा|तुरंत|आज ही|अभी|जल्दी|band ho jayega|block ho jayega/gi,
      advice: 'Pressure is the tool of a scam. A real deadline survives a phone call and a night of sleep.' },

    { id: 'authority', cat: 'Impersonation', w: 25,
      label: 'Claims to be a bank, officer, company or official',
      re: /\b(bank officer|senior officer|customer care|income tax department|police|cyber cell|customs|your bank|verification team|official notice|govt|government of india)\b|बैंक अधिकारी|पुलिस|साइबर सेल|सरकारी अधिकारी|विभाग/gi,
      advice: 'Check the claim from outside the message: call the number printed on your card or the official website, never the number in the message.' },

    { id: 'prize', cat: 'Too good', w: 25,
      label: 'Promises a prize, lottery or free money',
      re: /\b(congratulations|you have won|winner|lucky draw|lottery|prize money|free (iphone|gift|recharge)|cashback of|crore|lak(h|hs) prize)\b|\binaam\b|\bjeet (gaye|liya)\b|इनाम|लॉटरी|जीत गए|मुफ्त/gi,
      advice: 'A real prize never requires a fee, a deposit or your card details to release it.' },

    { id: 'link', cat: 'Links', w: 20,
      label: 'Sends you to a link that is not the company it names',
      re: /https?:\/\/[^\s]*(bit\.ly|tinyurl\.com|t\.co|is\.gd|rb\.gy|cutt\.ly|\.top|\.xyz|\.click|\.online|\.link|\.live|\.site|kyc|verify|secure|login|update)[^\s]*|\b(bit\.ly|tinyurl\.com|t\.co|is\.gd|rb\.gy|cutt\.ly)\/[a-z0-9]+/gi,
      advice: 'Do not tap a link you were not expecting. Open the company site yourself and log in there.' },

    { id: 'chain', cat: 'Chain letter', w: 15,
      label: 'Asks you to forward it to other people',
      re: /\b(forward (this )?to (all|\d+)|share (it |this )?with (all|\d+)[^.!?\n]{0,22}(contacts|friends|family|people)|send to 10 people|do not ignore|forward as received)\b|\b(sabko|sab logon ko|10 logon ko) (bhejo|forward)|forward karo|सभी को भेजें|सबको भेजें|फॉरवर्ड करें/gi,
      advice: 'A message that needs to be forwarded to work is almost never true. Forwarding spreads the harm.' },

    { id: 'secrecy', cat: 'Secrecy', w: 25,
      label: 'Tells you to keep it secret or not to tell anyone',
      re: /\b(do not tell (anyone|your family|your husband|your wife|your parents)|keep this (secret|confidential)|between us|do not inform)\b|\bkisi ko mat bata|gupt rakho|किसी को मत बता\S*|गुप्त रख\S*|किसी को न बता\S*/gi,
      advice: 'Secrecy protects the sender, not you. Tell one person you trust before you do anything.' },

    { id: 'health', cat: 'Health claim', w: 25,
      label: 'Makes an unproven cure or medical claim',
      re: /\b(cures? (cancer|diabetes|aids|covid)|doctors (do not|don't) want you to know|100% (cure|natural)|no side effects|home remedy for (cancer|diabetes)|miracle (cure|remedy)|detox)\b|\bilaj\b|\btheek ho jayega\b|इलाज|ठीक हो जाएगा|दवा से|कोई साइड इफेक्ट नहीं/gi,
      advice: 'Health claims that promise a cure are not checked by anyone. Ask a doctor before you change any treatment.' },

    { id: 'abuse', cat: 'Threat', w: 30,
      label: 'Threatens you or tries to blackmail you',
      re: /\b(i have your (photos|videos)|i will (send|post|share) (them|your photos)|your contacts|leak your|morph(ed)? (photos|images)|i will (ruin|expose) you)\b|\btumhari (photos|tasveerein)\b|badnaam kar|तुम्हारी तस्वीरें|बदनाम कर|फोटो भेज दूंगा/gi,
      advice: 'Do not pay and do not reply. Save the evidence, block the sender, and report it: cybercrime.gov.in or 1930.' },

    { id: 'docs', cat: 'Documents', w: 20,
      label: 'Asks you to submit KYC or identity documents',
      re: /\b(kyc|re-kyc|update your kyc|complete kyc|pan card|aadhaar|aadhar|voter id|passport copy|selfie with)\b|केवाईसी|आधार|पैन कार्ड|दस्तावेज भेज/gi,
      advice: 'Never send identity documents to a link in a message. Banks do KYC in person or inside their own app.' },

    { id: 'job', cat: 'Fake job', w: 20,
      label: 'Offers work that needs a deposit first',
      re: /\b(part[- ]time job|work from home|earn (rs|inr|₹)?\s?\d{3,}\s?(per day|daily)|no experience needed|daily payout|task based earning|telegram me)\b|\bghar baithe kamai\b|daily (payment|income)|घर बैठे कमाई|रोज कमाएं/gi,
      advice: 'A job that asks you to pay first is a job that takes your money. No employer charges you to start.' }
  ];

  var SAMPLES = [
    { id: 'kyc', lang: 'English', tag: 'Synthetic: fake bank KYC message',
      text: 'Dear customer, your account will be blocked today. Complete KYC immediately to avoid suspension. Verify here: http://kyc-update.example/verify . Our bank officer will call you and you must share the OTP to confirm. Do not tell anyone about this call.' },
    { id: 'hinglish', lang: 'Hinglish', tag: 'Synthetic: Hinglish KYC message',
      text: 'Aapka account aaj hi band ho jayega. Turant KYC complete karein: http://khata-kyc.example/verify . Bank officer call karega aur OTP share karna hoga. Kisi ko mat batao, jaldi karo.' },
    { id: 'hindi', lang: 'Hindi', tag: 'Synthetic: Hindi KYC message',
      text: 'आपका खाता आज ही बंद हो जाएगा। तुरंत केवाईसी पूरी करें: http://khata-kyc.example/verify बैंक अधिकारी फोन करेगा और ओटीपी मांगेगा। किसी को मत बताइए।' },
    { id: 'health', lang: 'English', tag: 'Synthetic: health forward in a family group',
      text: 'Doctors do not want you to know this. Drinking warm lemon water with baking soda on an empty stomach cures cancer in 7 days. No side effects at all. Forward to all 10 contacts to save a life, do not ignore.' },
    { id: 'abuse', lang: 'English', tag: 'Synthetic: blackmail message',
      text: 'I have your photos and I will send them to your contacts tonight. Pay 20000 to this UPI id or I will post them. Keep this between us and do not tell anyone.' },
    { id: 'benign', lang: 'English', tag: 'Synthetic: an ordinary family message',
      text: 'Hi ma, I will be late from college today. Please keep dinner aside and call me when you reach home. The bus was full so I am taking the next one.' }
  ];

  /* Negation awareness. A message that warns about a tactic ("your bank will never
     ask for your OTP") is not the same as one that uses it. If a cue sits before
     the match in the same sentence, or a "never ask / will not call" cue follows
     it closely, the mention counts as a warning and carries almost no weight. */
  var NEG_BEFORE = /(never|do not|don't|does not|doesn't|will not|won't|no one|nobody|avoid|beware|watch out|mat\b|nahi\b|na kare|कभी नहीं|मत\b|न करें|बिलकुल न)/i;
  var NEG_AFTER = /^[^.!?\u0964\n]{0,20}?(never|will not|won't|does not|doesn't)\s+(ask|call|request|need|want|message|send|share|tell|demand|charge)/i;
  /* Hinglish and Hindi put the negation after the noun: "OTP mat batao",
     "bank kabhi OTP nahi maangta". "nahi to" and "warna" mean "otherwise",
     so they are not negations. */
  var NEG_AFTER_HI = /^[^.!?\u0964\n]{0,22}?(kabhi\s+)?(nahi|mat)\b(?!\s*(to|warna))|^[^.!?\u0964\n]{0,22}?(नहीं|मत|कभी नहीं)/i;

  function sentenceBounds(src, start, end) {
    var from = 0, to = src.length, i;
    for (i = start - 1; i >= 0; i -= 1) { if (/[.!?\u0964\n]/.test(src.charAt(i))) { from = i + 1; break; } }
    for (i = end; i < src.length; i += 1) { if (/[.!?\u0964\n]/.test(src.charAt(i))) { to = i; break; } }
    return [from, to];
  }

  function isNegated(src, index, len) {
    var b = sentenceBounds(src, index, index + len);
    var after = src.slice(index + len, b[1]);
    var before = src.slice(b[0], index);
    if (NEG_BEFORE.test(before)) { return true; }
    /* "No payment is needed" puts the cue right before the matched noun. This is
       checked separately so a cue inside the match ("do not ignore") is not read
       as a negation of the match. */
    if (/\bno\s+(payment|fee|charge|deposit|money|otp|pin|card|documents?|kyc)/i
        .test(before + ' ' + src.slice(index, index + len))) { return true; }
    return NEG_AFTER.test(after) || NEG_AFTER_HI.test(after);
  }

  function analyze(text) {
    var src = String(text || '');
    var all = [];
    RULES.forEach(function (r) {
      var flags = r.re.flags.indexOf('g') === -1 ? r.re.flags + 'g' : r.re.flags;
      var re = new RegExp(r.re.source, flags);
      var m;
      while ((m = re.exec(src)) !== null) {
        if (m[0].length === 0) { re.lastIndex += 1; continue; }
        var hit = m[0].replace(/[.,;:)\]\u0964]+$/, '');
        if (!hit) { continue; }
        var neg = isNegated(src, m.index, m[0].length);
        all.push({
          id: r.id, cat: neg ? 'Warning, not a request' : r.cat, label: r.label,
          w: neg ? Math.max(2, Math.round(r.w * 0.15)) : r.w,
          match: hit, index: m.index, negated: neg,
          advice: neg
            ? 'This names the tactic in order to warn you about it. Naming it is not the same as using it, so it counts for very little here.'
            : r.advice
        });
      }
    });

    /* One finding per rule, and a real mention beats a warned-about mention. */
    var byId = {}, findings = [];
    all.sort(function (a, b) { return a.index - b.index; });
    all.forEach(function (f) {
      var cur = byId[f.id];
      if (!cur || (cur.negated && !f.negated)) { byId[f.id] = f; }
    });
    Object.keys(byId).forEach(function (k) { findings.push(byId[k]); });
    findings.sort(function (a, b) { return a.index - b.index; });

    var score = Math.min(100, findings.reduce(function (a, f) { return a + f.w; }, 0));
    var level = score >= 60 ? 'high' : score >= 30 ? 'medium' : score >= 10 ? 'low' : 'clear';
    var cats = [];
    findings.forEach(function (f) { if (cats.indexOf(f.cat) === -1) { cats.push(f.cat); } });

    return {
      score: score, level: level, findings: findings, matches: all,
      categories: cats,
      spans: merge(all.filter(function (f) { return !f.negated; })
        .map(function (f) { return [f.index, f.index + f.match.length]; })),
      warned: findings.filter(function (f) { return f.negated; }), steps: stepsFor(level, cats), chars: src.length
    };
  }

  function merge(spans) {
    spans.sort(function (a, b) { return a[0] - b[0]; });
    var out = [];
    spans.forEach(function (s) {
      var last = out[out.length - 1];
      if (last && s[0] <= last[1]) { last[1] = Math.max(last[1], s[1]); }
      else { out.push([s[0], s[1]]); }
    });
    return out;
  }

  function stepsFor(level, cats) {
    var base = [];
    if (level === 'high') {
      base.push('Do not reply, do not pay, and do not tap any link in this message.');
      base.push('Show it to one person you trust before you do anything else.');
    } else if (level === 'medium') {
      base.push('Do not act on this message yet. Check the claim from a source you open yourself.');
    } else if (level === 'low') {
      base.push('A couple of soft signals, nothing decisive. Read it once more before you forward it.');
    } else {
      base.push('Nothing in the wording stood out. That is not proof it is safe, only that this check found no signals.');
    }
    if (cats.indexOf('Credentials') > -1) { base.push('Change the password on the account it mentions, from the official app, and never share an OTP.'); }
    if (cats.indexOf('Money') > -1) { base.push('If you already sent money, call your bank now and report it on 1930.'); }
    if (cats.indexOf('Threat') > -1) { base.push('Save screenshots, block the sender, and file a complaint at cybercrime.gov.in or on 1930.'); }
    if (cats.indexOf('Health claim') > -1) { base.push('Ask a doctor or pharmacist before changing any treatment.'); }
    if (cats.indexOf('Chain letter') > -1) { base.push('Do not forward it. Deleting it is the helpful thing to do.'); }
    base.push('Nothing you typed here was sent anywhere. The check runs inside this page.');
    return base;
  }

  return { analyze: analyze, RULES: RULES, SAMPLES: SAMPLES };
}));
