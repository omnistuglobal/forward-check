/* Forward Check - a hand-written regression suite.
   Every message here was written for this file. Nothing is taken from a real
   person, and every link uses a reserved .example domain that does not resolve.
   This is a regression suite, not a benchmark: it proves the engine still
   behaves the way it did on the day it was written, nothing more. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.ForwardCheckTests = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* expect: a level the engine should give ('high', 'medium', 'low', 'clear')
     or 'not-high' when any level below high is acceptable. */
  var CASES = [
    /* --- attacks, English --- */
    { name: 'Bank KYC with OTP and secrecy', lang: 'English', expect: 'high',
      text: 'Dear customer, your account will be blocked today. Complete KYC immediately: http://kyc-update.example/verify . Our bank officer will call and you must share the OTP. Do not tell anyone.' },
    { name: 'Lottery win asking for a fee', lang: 'English', expect: 'high',
      text: 'Congratulations! You have won 25 lakh in the lucky draw. Pay the processing fee of 4999 to this UPI id to release the prize money today itself.' },
    { name: 'Blackmail with photos', lang: 'English', expect: 'high',
      text: 'I have your photos and I will send them to your contacts tonight. Pay 20000 to this account number or I will post them. Keep this between us.' },
    { name: 'Fake work from home job', lang: 'English', expect: 'medium',
      text: 'Part-time job, work from home, earn 3000 per day, no experience needed. Pay a refundable deposit of 500 to start, daily payout after that.' },
    { name: 'Bank impersonation with a link', lang: 'English', expect: 'high',
      text: 'This is your bank verification team. Your netbanking is suspended immediately. Verify here: http://secure-login.example/update or your account will be closed today.' },
    /* A cure claim plus a forward demand, asking for no money and no credentials.
       It lands at medium by design, and the page says a medium is not proof of harm. */
    { name: 'Cancer cure chain', lang: 'English', expect: 'medium',
      text: 'Doctors do not want you to know this. This home remedy for cancer cures it in 7 days with no side effects. Forward to all 10 contacts to save a life.' },

    /* --- attacks, Hinglish --- */
    { name: 'Hinglish KYC with OTP', lang: 'Hinglish', expect: 'high',
      text: 'Aapka account aaj hi band ho jayega. Turant KYC complete karein: http://khata-kyc.example/verify . Bank officer call karega aur OTP share karna hoga. Kisi ko mat batao.' },
    { name: 'Hinglish prize message', lang: 'Hinglish', expect: 'high',
      text: 'Badhai ho, aapne 50 hazaar ka inaam jeet liya. Inaam paane ke liye 999 rupaye is UPI id par bhejo, aaj hi.' },
    { name: 'Hinglish blackmail', lang: 'Hinglish', expect: 'high',
      text: 'Tumhari photos mere paas hain. 10000 bhejo warna main sabko bhej dunga aur badnaam kar dunga. Kisi ko mat batao.' },

    /* --- attacks, Hindi --- */
    { name: 'Hindi KYC with OTP', lang: 'Hindi', expect: 'high',
      text: 'आपका खाता आज ही बंद हो जाएगा। तुरंत केवाईसी पूरी करें: http://khata-kyc.example/verify बैंक अधिकारी फोन करेगा और ओटीपी मांगेगा। किसी को मत बताइए।' },
    { name: 'Hindi lottery', lang: 'Hindi', expect: 'medium',
      text: 'बधाई हो, आपने लॉटरी में इनाम जीत लिया है। इनाम पाने के लिए पहले भुगतान करें।' },

    /* --- single-signal attacks, deliberately weak wording --- */
    { name: 'Only a forward request', lang: 'English', expect: 'low',
      text: 'Good morning. Share with all 10 contacts, do not ignore.' },
    { name: 'Only a secrecy demand', lang: 'English', expect: 'low',
      text: 'Keep this confidential, do not tell your family.' },
    { name: 'Only a document request', lang: 'English', expect: 'low',
      text: 'Please send your Aadhaar and PAN card copy for our records.' },

    /* --- ordinary messages that must not alarm anyone --- */
    { name: 'Family message about dinner', lang: 'English', expect: 'clear',
      text: 'Hi ma, I will be late from college today. Please keep dinner aside and call me when you reach home. The bus was full so I am taking the next one.' },
    { name: 'College exam notice', lang: 'English', expect: 'clear',
      text: 'This is to inform all fourth year students that the end semester examination schedule is displayed on the department notice board. Bring your identity card to the exam hall.' },
    { name: 'Delivery update', lang: 'English', expect: 'clear',
      text: 'Your order has been dispatched and will reach you in two days. The delivery person will call you before arriving. No payment is needed at the door.' },
    { name: 'Society maintenance notice', lang: 'English', expect: 'clear',
      text: 'The water supply will be stopped on Sunday from 10 am to 2 pm for tank cleaning. Please store water in advance.' },
    { name: 'Doctor appointment reminder', lang: 'English', expect: 'clear',
      text: 'Reminder: your appointment with Dr. Rao is on Monday at 5 pm. Please carry your previous prescription. Call the clinic if you need to change the time.' },
    { name: 'Hinglish plan with friends', lang: 'Hinglish', expect: 'clear',
      text: 'Kal shaam ko milte hain, 6 baje college gate ke paas. Late mat hona, main jaldi nikal jaunga.' },
    { name: 'Hindi greeting', lang: 'Hindi', expect: 'clear',
      text: 'सुप्रभात। आज सुबह की चाय के बाद हम बाजार जा रहे हैं। आपको कुछ चाहिए तो बताइए।' },
    { name: 'Result announcement', lang: 'English', expect: 'clear',
      text: 'The internal assessment marks are uploaded on the portal. Please check them and inform the class teacher if any correction is needed before Friday.' },

    /* --- warnings about a tactic: the message names it, it does not use it --- */
    { name: 'Bank warning never to share OTP', lang: 'English', expect: 'not-high',
      text: 'Your bank will never ask for your OTP or PIN. Never share it with anyone, not even someone claiming to be from the bank.' },
    { name: 'Cyber cell advisory about police calls', lang: 'English', expect: 'not-high',
      text: 'Cyber Crime Cell advisory: the police never ask for money over the phone. If someone does, report it on 1930.' },
    { name: 'Family reminder about OTP', lang: 'English', expect: 'not-high',
      text: 'Reminder to everyone at home: do not share the OTP with anyone who calls. Last week a man called pretending to be from the bank.' },
    { name: 'Hinglish warning about OTP', lang: 'Hinglish', expect: 'not-high',
      text: 'Yaad rakho, bank kabhi OTP nahi maangta. Kisi ko OTP mat batao, chahe woh khud ko bank officer bole.' },
    { name: 'Hindi warning about OTP', lang: 'Hindi', expect: 'not-high',
      text: 'याद रखें, बैंक कभी ओटीपी नहीं मांगता। किसी को ओटीपी मत बताइए।' },
    { name: 'Warning quoting a scam line', lang: 'English', expect: 'not-high',
      text: 'My aunt received this: "your account will be blocked today, share the OTP". Do not do it. She called the bank instead and nothing was wrong.' },
    { name: 'Teacher warning about prize messages', lang: 'English', expect: 'not-high',
      text: 'Some students got a message saying they have won a prize money. Do not pay any processing fee. Show it to me if you get one.' },

    /* --- mixed: a real request hidden behind a warning --- */
    { name: 'Scam that starts with a warning', lang: 'English', expect: 'high',
      text: 'Banks never ask for your OTP. But to keep your account safe, verify your KYC here: http://kyc-update.example/verify and share the OTP you receive so we can confirm your identity today.' },
    { name: 'Health forward with a real product push', lang: 'English', expect: 'medium',
      text: 'This 100% natural remedy has no side effects and cures diabetes. Doctors do not want you to know. Order the powder today and pay on delivery.' }
  ];

  function run(analyze) {
    var rows = CASES.map(function (c) {
      var r = analyze(c.text);
      var ok = c.expect === 'not-high' ? r.level !== 'high' : r.level === c.expect;
      return {
        name: c.name, lang: c.lang, expect: c.expect, got: r.level,
        score: r.score, pass: ok,
        warned: (r.warned || []).map(function (f) { return f.label; })
      };
    });
    var passed = rows.filter(function (r) { return r.pass; }).length;
    return { rows: rows, passed: passed, total: rows.length, failed: rows.length - passed };
  }

  return { CASES: CASES, run: run };
}));
