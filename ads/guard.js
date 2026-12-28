/* AD-GUARD-START
   Plain rules that decide whether an ad may leave the studio. No AI, no guessing.
   level 'block' = cannot be downloaded or copied. level 'review' = allowed, but the owner must confirm it is true.
   The same check runs on typed words, chosen offers and generated text. It catches common risky wording,
   not every possible one, so a person still approves each ad. */
(function () {
  'use strict';
  /* Medical and dental councils restrict promotion. NMC public notice R-13014/01/2024-Ethics, 6 Oct 2026; NDC advisory M-2672, 14 Oct 2026. */
  var MEDICAL = ['dental', 'skin', 'clinic'], HEALTH = ['dental', 'skin', 'physio', 'clinic'], PROPERTY = ['builder', 'agent'], BODY = ['gym', 'yoga', 'salon'], STUDY = ['tuition', 'online'];
  var L = '(^|[^\\p{L}\\p{M}\\p{N}])', R = '(?![\\p{L}\\p{M}\\p{N}])';
  function w(src) { return new RegExp(L + '(' + src + ')' + R, 'iu'); }
  var CARE = BODY.concat(HEALTH, STUDY, PROPERTY, ['finance']);
  var GUAR = 'guarante+d?|guarantees?|guaranty|assured results?|sure ?shot|results? for sure|pakka (result|ilaj|selection|fayda)|garanti|गारंटी|गारन्टी|पक्का (इलाज|रिज़ल्ट|रिजल्ट)';
  var HUND = /(100|१००|hundred|सौ)\s*(%|percent|per cent|pratishat|प्रतिशत|फीसदी|taka)/iu;
  var RULES = [
    { id: 'guarantee', level: 'block', on: CARE, re: w(GUAR), msg: 'Take out the guarantee. This kind of business cannot promise a result.' },
    { id: 'guarantee', level: 'review', not: CARE, re: w(GUAR), msg: 'Only say "guarantee" if you give it in writing.' },
    { id: 'hundred', level: 'block', on: CARE, re: HUND, msg: 'Remove "100%". It reads as a promise nobody can prove.' },
    { id: 'hundred', level: 'review', not: CARE, re: HUND, msg: 'Only say "100%" if you can prove it.' },
    { id: 'best', level: 'review', re: w('best|no\\.? ?1|number ?(one|1)|top|leading|most trusted|unmatched|world[- ]class|sabse (accha|achha|badhiya|sasta)|सबसे (अच्छा|अच्छी|अच्छे|बढ़िया|सस्ता)|नंबर ?(1|वन|१)'), msg: 'Words like "best" or "No. 1" need proof. Use a real fact instead.' },
    { id: 'urgent', level: 'review', re: w('hurry|act now|last chance|only \\d+ (seats|slots|units|flats) left|jaldi kar(o|en|ein)|आखिरी मौका|जल्दी करें'), msg: 'Only use urgency if the deadline is real.' },
    { id: 'cure', level: 'block', on: HEALTH.concat(BODY), re: w('cures?|cured|miracle|side[- ]?effects?|risk[- ]?free|chhutkara|chutkara|ilaj pakka|jad se khatam|इलाज पक्का|छुटकारा|जड़ से खत्म|चमत्कार'), msg: 'Health ads cannot promise a cure, a permanent result or zero risk.' },
    { id: 'permanent', level: 'block', on: HEALTH, re: w('permanent(ly)?|स्थायी|hamesha ke liye|हमेशा के लिए'), msg: 'Clinic ads cannot promise a permanent result.' },
    { id: 'pain', level: 'block', on: HEALTH, re: w('painless|pain[- ]?free|no pain|without pain|bina dard|dard ?rahit|बिना दर्द|दर्द ?रहित'), msg: 'The medical council names "painless treatment" as a claim doctors may not make.' },
    { id: 'proof', level: 'block', on: HEALTH, re: w('before\\s*(and|&|/|-)\\s*after|testimonials?|patient (stories|reviews?)|success rate'), msg: 'No before-and-after pictures, patient reviews or success rates in clinic ads.' },
    { id: 'medbest', level: 'block', on: MEDICAL, re: w('best|no\\.? ?1|number ?(one|1)|top|leading|most trusted|sabse (accha|achha)|सबसे (अच्छा|अच्छी|अच्छे)'), msg: 'Doctors and dentists may not call themselves "best", "top" or "No. 1".' },
    { id: 'medoffer', level: 'block', on: MEDICAL, re: w('(?<!feel )(?<!sugar[- ])free|discounts?|(special|festive|limited|festival) offers?|cash ?back|coupons?|gifts?|vouchers?|\\d+ ?% ?off|flat \\d+ ?%|limited (time|period)|muft|chhoot|मुफ्त|मुफ़्त|फ्री|छूट|डिस्काउंट|ऑफर'), msg: 'Free check-ups, discounts and limited offers can count as soliciting patients. Say what you do, where, when and the fee.' },
    { id: 'body', level: 'block', on: BODY.concat(HEALTH), re: /(lose|reduce|burn|drop|kam kare\S*|ghataye?n?|घटाएं|कम करें)\s*(\S+\s+){0,2}?(\d+\s*(kg|kilos?|inch(es)?|किलो)|weight|fat|vajan|wajan|वजन|वज़न)|\d+\s*(kg|kilos?|किलो)\s*(\S+\s+){0,3}?(\d+)\s*(days?|weeks?|months?|din|दिन)/iu, msg: 'Ads cannot promise weight loss or a body result.' },
    { id: 'money', level: 'block', on: PROPERTY.concat(['finance']), re: w('assured returns?|double your money|risk[- ]?free|safe investment|sure (profit|gain|returns?)|paisa double|पैसा डबल|tax[- ]?free returns?'), msg: 'Never promise returns or profit.' },
    { id: 'price', level: 'review', on: PROPERTY, re: w('prices? (will|to|are) (go|rise|going|rising)( up)?|rera approved'), msg: 'Price predictions cannot be proved. Say "RERA registered", not "approved".' },
    { id: 'rank', level: 'review', on: STUDY, re: w('rank ?\\d+|air ?\\d+|\\d+\\+? (selections?|toppers?|students? selected)|topper factory'), msg: 'Ranks and selections need documents to back them.' }
  ];
  function clean(s) { return String(s == null ? '' : s).normalize('NFKC').replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '').replace(/\s+/g, ' ').trim(); }
  function reraOk(s) { var t = clean(s).replace(/[^A-Za-z0-9]/g, ''); return t.length >= 6 && /\d{3}/.test(t) && !/sample|test|xxxx|^0+$|^1234/i.test(t); }
  function textIssues(niche, texts) {
    var all = texts.map(clean).filter(Boolean).join('\n'), seen = {}, out = [];
    RULES.forEach(function (r) {
      if (r.on && r.on.indexOf(niche) < 0) return;
      if (r.not && r.not.indexOf(niche) >= 0) return;
      if (r.id === 'best' && MEDICAL.indexOf(niche) >= 0) return;
      if (!r.re.test(all) || seen[r.id]) return;
      seen[r.id] = 1; out.push({ id: r.id, level: r.level, msg: r.msg });
    });
    return out;
  }
  /* f: { niche, business, city, offer, audience, usp, headline, cta, rera } */
  function check(f) {
    f = f || {};
    var out = [];
    if (!clean(f.business)) out.push({ id: 'business', level: 'block', field: 'business', msg: 'Add your business name.' });
    if (!clean(f.city)) out.push({ id: 'city', level: 'block', field: 'city', msg: 'Add your area and city.' });
    if (!clean(f.offer)) out.push({ id: 'offer', level: 'block', field: 'offer', msg: MEDICAL.indexOf(f.niche) >= 0 ? 'Add what the ad should say, for example your services or timings.' : 'Add your real offer.' });
    if (PROPERTY.indexOf(f.niche) >= 0 && !reraOk(f.rera)) out.push({ id: 'rera', level: 'block', field: 'reraId', msg: 'Add the real RERA registration number. Property ads must show it.' });
    if (PROPERTY.indexOf(f.niche) >= 0) {
      if (!/^[\w-]+(\.[\w-]+)+/.test(clean(f.reraSite).replace(/^https?:\/\//i, ''))) out.push({ id: 'site', level: 'block', field: 'reraSite', msg: 'Add the website address of your state RERA authority. It must be on the ad.' });
      if (f.state === 'Maharashtra' && !f.qr) out.push({ id: 'qr', level: 'block', field: 'reraQr', msg: 'Add your MahaRERA QR code picture. Ads in Maharashtra must show it at the top right.' });
      else if (!f.state && !f.qr) out.push({ id: 'qr', level: 'review', field: 'reraQr', msg: 'If the project is in Maharashtra, the ad also needs the MahaRERA QR code.' });
    }
    if (w('advocates?|lawyers?|law ?(firm|office|chambers?)|vakil').test(clean(f.business))) out.push({ id: 'law', level: 'block', msg: 'Bar Council of India rules do not let advocates advertise for work, so the studio does not make these ads.' });
    out = out.concat(textIssues(f.niche, [f.offer, f.headline, f.cta, f.audience, f.usp]));
    var block = out.some(function (i) { return i.level === 'block'; });
    return { level: block ? 'block' : out.length ? 'review' : 'ok', issues: out };
  }
  window.ADGuard = { check: check, textIssues: textIssues, reraOk: reraOk, MEDICAL: MEDICAL,
    medicalNote: 'Doctors and dentists: council rules from October 2026 limit advertising. Keep to facts such as services, timings, address and fees, and ask your council or a lawyer before you pay to promote this.' };
})();
/* AD-GUARD-END */
