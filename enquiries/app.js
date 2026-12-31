(function () {
  var R = window.REG, KEY = 'enquiry-register-v1', $ = document.getElementById.bind(document);
  var S, tab = 'today', month, find = '', filter = 'live', broken = false, saveFail = false, first = { type: 'gym', lang: 'hi', ui: 'en', biz: '', me: '' }, openId = null, demo = false;
  var wideQ = window.matchMedia('(min-width:1000px)'), wide = function () { return wideQ.matches && S && (tab === 'today' || tab === 'all'); };

  /* ---------- words on screen: [Hinglish, English] ---------- */
  var W = {
    today: ['Aaj', 'Today'], all: ['Sab', 'Everyone'], add: ['Enquiry likhein', 'Add enquiry'], counts: ['Hisaab', 'Numbers'], set: ['Settings', 'Settings'],
    none: ['Aaj sabko jawab mil gaya', 'Everyone has a reply today'], one: ['Aaj *1 insaan* ko jawab dena hai', '*1 person* needs a reply today'], many: ['Aaj *{n} logon* ko jawab dena hai', '*{n} people* need a reply today'],
    start: ['Pehli enquiry likhiye', 'Add your first enquiry'], startP: ['Naam aur number likhiye. WhatsApp message taiyaar milega, aur agli baar kab poochna hai yeh yaad rahega.', 'Write a name and number. The WhatsApp message will be ready, and the next follow-up date is set for you.'],
    now: ['Abhi jawab dein', 'Reply now'], soon: ['Aage', 'Coming up'], doneT: ['Aaj ka kaam ho gaya', 'Done for today'], doneP: ['Agli date aane par naam yahan dikhega.', 'Names appear here when their date comes.'],
    late: ['late', 'late'], day: ['din', 'day'], days: ['din', 'days'], new_: ['Naya', 'New'], aaj: ['Aaj', 'Today'], kal: ['Kal', 'Tomorrow'],
    wa: ['WhatsApp message', 'WhatsApp message'], call: ['Call', 'Call'], came: ['Aaye the?', 'Did they come?'],
    askSent: ['{n} ko message bhej diya?', 'Did you send the message to {n}?'], yesSent: ['Haan, bhej diya', 'Yes, sent'], notSent: ['Nahi bheja', 'Not sent'],
    name: ['Naam', 'Name'], phone: ['Mobile number', 'Mobile number'], want: ['Kya chahiye?', 'What do they want?'], src: ['Kahan se aaye?', 'Where did they come from?'], note: ['Note', 'Note'], opt: ['zaroori nahi', 'optional'],
    save: ['Save karein', 'Save'], close: ['Band karein', 'Close'], cancel: ['Rehne dein', 'Cancel'], edit: ['Naam ya number badlein', 'Edit details'], del: ['Hata dein', 'Delete'],
    badPhone: ['Sahi mobile number likhiye, 10 number. Videsh ka ho to + se shuru karein.', 'Enter a 10-digit mobile number. For another country, start with +.'], dup: ['Yeh number pehle se likha hai:', 'This number is already saved as'], openIt: ['Kholein', 'Open'],
    msg: ['Message', 'Message'], msgP: ['Bhejne se pehle badal sakte hain. Hum khud kuch nahi bhejte.', 'You can change it before sending. Nothing is sent by itself.'], notAsked: ['Inhone aapse poocha nahi tha, isliye message khud likhiye. Apna naam batayein aur likhein ki "no" kehne par dobara message nahi karenge.', 'This person did not ask you, so write your own message. Say who you are and that you will stop if they reply "no".'],
    openWa: ['WhatsApp kholein', 'Open WhatsApp'], reply: ['Kya hua?', 'What happened?'], visit: ['Aane ka din tay hua', 'Visit fixed'], later: ['Baad mein poochna hai', 'Ask again later'], join: ['Join ho gaye', 'Joined'], no: ['Mana kar diya', 'Said no'],
    cameNo: ['Nahi aaye', 'Did not come'], cameThink: ['Aaye, abhi soch rahe hain', 'Came, still deciding'], date: ['Kis din?', 'Which day?'], time: ['Kis time?', 'What time?'], amount: ['Kitne rupaye mile?', 'Amount received (₹)'],
    hist: ['Ab tak', 'So far'], addNote: ['Note jodein', 'Add note'], pastDate: ['Aaj ya aage ka din chuniye.', 'Choose today or a later day.'], needNote: ['Pehle note likhiye.', 'Write a note first.'],
    reopen: ['Phir se baat shuru hui', 'Talking again'], undo: ['Wapas karein', 'Undo'], saved: ['Save ho gaya', 'Saved'], gone: ['Hata diya', 'Deleted'], next: ['Agli date: {d}', 'Next date: {d}'], closed: ['Band ho gaya', 'Closed'], joinedT: ['{n}: join ho gaye', '{n} joined'],
    findL: ['Naam ya number dhoondhein', 'Search name or number'], live: ['Chal rahe', 'Active'], joinedF: ['Join hue', 'Joined'], closedF: ['Band', 'Closed'], noFind: ['Koi naam nahi mila', 'No one found'], more: ['Aur dikhayein', 'Show more'],
    quiet: ['Jawab nahi aaya, band', 'No reply, closed'], saidNo: ['Mana kiya, message nahi karna', 'Said no, do not message'],
    sumNone: ['{m} mein abhi koi enquiry nahi likhi.', 'No enquiries saved in {m} yet.'], sum: ['{m} mein {a} logon ne poocha. {f} ko usi din jawab mila. {v} ka aana tay hua. {j} join hue.', '{a} people asked in {m}. {f} got a reply the same day. {v} fixed a visit. {j} joined.'], sumAmt: ['Unse {r} mile.', 'They paid {r}.'],
    from: ['Kahan se', 'From'], asked: ['Poocha', 'Asked'], fixed: ['Aana tay', 'Visit'], joinedC: ['Join', 'Joined'], unk: ['Pata nahi', 'Not noted'], which: ['Kis jagah se log aa rahe hain', 'Where people come from'], sumP: ['Yeh ginti sirf aapke likhe hue record se hai.', 'Counted only from what you have written here.'], prev: ['Pichla mahina', 'Previous month'], nxt: ['Agla mahina', 'Next month'],
    h1: ['Har enquiry ko milega *jawab*.', 'Every enquiry gets a *reply*.'],
    lead: ['Koi WhatsApp, Instagram ya counter par rate poochta hai. Uska number yahan likhiye. Jawab likha hua milega aur agli baar kab poochna hai, yeh yaad rahega.', 'Someone asks your price on WhatsApp, on Instagram or at the counter. Save the number here. Your reply is written for you, and the follow-up dates are set.'],
    eye: ['Aapki enquiry list', 'Your enquiry list'], scroll: ['Neeche karke dekhiye', 'Scroll to try it'],
    navTry: ['Karke dekhiye', 'Try it'], navHow: ['Kaise chalta hai', 'How it works'], navAsk: ['Sawaal', 'Questions'],
    demoH: ['Button dabaiye. *Dekhiye kya hota hai.*', 'Press send. *See what happens.*'], demoP: ['Neha ne rate poocha hai. Pehla jawab bhejiye, phir dekhiye ki jawab na aaye to list kya karti hai.', 'Neha has asked for your price. Send the first reply, then see what the list does when there is no answer.'],
    howH: ['Subah kholiye. *Bas itna hi.*', 'Open it in the morning. *That is all.*'],
    askH: ['Koi doubt hai? *Humse poochiye.*', 'Have a doubt? *Ask us.*'], askP: ['Neeche se sawaal chuniye. WhatsApp khulega, message likha hua. Send aap dabate hain.', 'Tap a question. WhatsApp opens with it already typed, and you press send.'],
    ask: ['Ad Studio se poochein', 'Ask Ad Studio'], askS: ['Madad', 'Help'], fab: ['WhatsApp par baat karein', 'Chat on WhatsApp'], faqH: ['Log aksar yeh poochte hain', 'What people usually ask'], askNo: ['Hamara WhatsApp number: {n}', 'Our WhatsApp number: {n}'], stuck: ['Kuch samajh nahi aaya? Humse poochiye', 'Not sure about something? Ask us'],
    rate: ['Rate ya timing ki line', 'Your price or timing line'], rateP: ['pehle jawab mein jayegi', 'goes in the first reply'], rateEg: ['jaise: Monthly fees ₹1,500 se shuru', 'like: Monthly fees start at ₹1,500'],
    look: ['Sample naam ke saath dekhein', 'Try it with sample names'], begin1: ['Apni list shuru karein', 'Start my list'], noSign: ['Sign-up nahi. Naam aur number sirf aapke phone mein.', 'No sign-up. Names and numbers stay on your phone.'],
    tryIt: ['Karke dekhiye', 'Try it'], d1: ['Jawab bhejein', 'Send the reply'], d2: ['Jawab nahi aaya. 3 din aage chalein', 'No answer. Jump 3 days'], d3: ['Phir bhi nahi. 7 din aage chalein', 'Still nothing. Jump 7 days'], d4: ['Phir se dekhein', 'Start again'],
    s1: ['Pehla jawab', 'First reply'], s2: ['Dobara poochna', 'Second message'], s3: ['Aakhri message', 'Last message'], sCheck: ['Phir poochna', 'Ask again'], sVisit: ['Aane ki yaad', 'Visit reminder'], sCame: ['Aaye the?', 'Did they come?'], sMissed: ['Naya din poochna', 'Ask for a new day'], stop: ['Iske baad koi message nahi.', 'After this, no more messages.'],
    how1: ['Aaj kisko jawab dena hai', 'See who is waiting'], how1p: ['Sabse upar wahi log jinhe aaj jawab dena hai.', 'The people who need a reply today are at the top.'], how2: ['Message dekhiye, bhejiye', 'Read the message, send it'], how2p: ['WhatsApp khulta hai, message likha hua. Send aap dabate hain.', 'WhatsApp opens with the text ready. You press send.'], how3: ['Mahine ka hisaab', 'See the month'], how3p: ['Kitne logon ne poocha, kitne aaye, kitne join hue, aur kahan se.', 'How many asked, visited and joined, and where they came from.'],
    demoBar: ['Sample naam. Kuch send nahi hota.', 'Sample names. Nothing is sent.'], visitQ: ['Aaye the?', 'Did they come?'], demoSend: ['Sample: yahan WhatsApp khulta', 'Sample: WhatsApp would open here'], choose: ['List se ek naam chuniye.', 'Choose a name from the list.'], plan: ['Follow-up', 'Follow-ups'], prevMsg: ['Aapka message aisa dikhega', 'Your message will look like this'], setT: ['Shuru karne se pehle', 'Before you start'], home: ['Shuruaat', 'Home'], same: ['Usi din jawab', 'Replied same day'], biz: ['Business ka naam', 'Business name'], me: ['Aapka naam', 'Your name'], meP: ['message mein dikhega', 'shown in messages'], type: ['Kaam', 'Type of business'], mlang: ['Customer ko message kis bhasha mein?', 'Language of messages'], begin: ['List shuru karein', 'Start the list'], needBiz: ['Business ka naam likhiye.', 'Enter your business name.'],
    priv: ['Naam aur number sirf is phone mein rehte hain. Hamare paas nahi aate.', 'Names and numbers stay on this phone. They are not sent to us.'],
    bk: ['Backup', 'Backup'], bkP: ['Phone kho jaye ya browser ka data saaf ho jaye to sab mit jayega. Hafte mein ek baar backup file save karein. Us file mein customers ke number hain, kisi ko na bhejein.', 'If the phone is lost or browser data is cleared, everything is gone. Save a backup file once a week. It holds customer numbers, so do not share it.'], bkDo: ['Backup file save karein', 'Save backup file'], bkGet: ['Backup file wapas laayein', 'Restore from a backup file'], bkLast: ['Pichla backup: {d}', 'Last backup: {d}'], bkNever: ['Abhi tak backup nahi liya', 'No backup yet'], bkNag: ['{n} naam likhe hain aur backup purana hai.', '{n} names saved and no recent backup.'], bkBad: ['Yeh is list ki backup file nahi hai. Kuch nahi badla.', 'This is not a backup from this list. Nothing changed.'],
    badAmt: ['Sirf number likhiye, jaise 2500.', 'Use numbers only, like 2500.'], orType: ['ya yahan likhiye', 'or type here'],
    bkSure: ['Is phone ke {a} naam hat jayenge aur file ke {b} naam aa jayenge.', 'The {a} names on this phone will be replaced by {b} from the file.'], bkYes: ['Haan, badal dein', 'Yes, replace'],
    rem: ['Roz ki yaad', 'Daily reminder'], remP: ['Yeh page khud ghanti nahi baja sakta. Yeh file phone ke calendar mein kholiye, roz yaad dilayega.', 'This page cannot ring by itself. Open this file in your phone calendar for a daily reminder.'], remDo: ['Calendar file lein', 'Get calendar file'], remT: ['Enquiry list dekhein', 'Check the enquiry list'],
    imp: ['Purani list laayein', 'Bring in a list'], impP: ['Excel ya Google Sheet se CSV file chuniye, ya naam aur number yahan paste karein.', 'Choose a CSV file from Excel or Google Sheets, or paste names and numbers here.'], impFile: ['CSV file chunein', 'Choose CSV file'], impPaste: ['Ya yahan paste karein', 'Or paste here'], impLook: ['Pehle dekhein', 'Check the list'], impAsk: ['Kya in logon ne khud aapse poocha tha?', 'Did these people contact you first?'], impYes: ['Haan', 'Yes'], impNo: ['Nahi', 'No'],
    impSum: ['{a} naye naam. {d} pehle se likhe hain. {b} ke number sahi nahi.', '{a} new. {d} already saved. {b} without a usable mobile number.'], impDo: ['{a} naam jodein', 'Add {a} names'], impDone: ['{a} naam jud gaye', '{a} names added'], impNoPhone: ['Is list mein mobile number wala column nahi mila.', 'No mobile number column found in this list.'], impEmpty: ['List khaali hai.', 'The list is empty.'], impBig: ['File bahut badi hai. 2 MB se chhoti file lein.', 'The file is too big. Use one under 2 MB.'],
    exp: ['Excel ke liye list', 'List for Excel'], expDo: ['CSV file save karein', 'Save CSV file'], inst: ['Phone par app jaisa rakhein', 'Keep it like an app'], instP: ['Android par Chrome ke menu mein "Add to Home screen" chuniye. iPhone par Safari ke Share button mein. iPhone par pehle yeh karein, phir naam likhein, kyunki dono jagah ka record alag rehta hai.', 'On Android, choose "Add to Home screen" in the Chrome menu. On iPhone, use the Safari Share button. On iPhone do this before adding names, because the two keep separate records.'],
    broken: ['Is phone par record khul nahi raha. Kuch badla nahi gaya. Backup file se wapas laayein.', 'The saved records could not be opened. Nothing was changed. Restore from a backup file.'], noSave: ['Save nahi hua. Phone mein jagah kam hai ya browser private mode mein hai.', 'Not saved. Storage is full or the browser is in private mode.'],
    by: ['Ad Studio ne banaya', 'Made by Ad Studio']
  };
  /* Ready questions for Ad Studio: [label, message], each in [Hinglish, English] */
  var AD = '917016401347', SITE = 'https://adstudiolucknow.com/';
  var ASKS = [
    [['Mere business mein yeh kaise chalega?', 'How will this work for my business?'], ['mere business mein enquiry list kaise chalegi?', 'how will the enquiry list work for my business?']],
    [['Iska kharcha kitna hai?', 'What does it cost?'], ['enquiry list ka kharcha kitna hai?', 'what does the enquiry list cost?']],
    [['Kya aap ise mere liye set kar denge?', 'Can you set it up for me?'], ['kya aap enquiry list mere liye set kar denge?', 'can you set up the enquiry list for me?']],
    [['Mujhe ads se aur enquiry chahiye', 'I want more enquiries from ads'], ['mujhe ads se aur enquiry chahiye. Batayein kaise shuru karein.', 'I want more enquiries from ads. How do we start?']],
    [['Kuch chal nahi raha', 'Something is not working'], ['enquiry list mein ek problem hai: ', 'I have a problem with the enquiry list: ']],
    [['Kuch aur poochna hai', 'Something else'], ['mera ek sawaal hai: ', 'I have a question: ']]
  ];
  var FAQ = [
    [['Mere customers ke number kaun dekh sakta hai?', 'Who can see my customers\u2019 numbers?'], ['Sirf aap. Naam aur number isi phone ya computer mein rehte hain, Ad Studio ke paas nahi aate.', 'Only you. Names and numbers stay on this phone or computer. They do not come to Ad Studio.']],
    [['Kya yeh khud message bhejta hai?', 'Does it send messages by itself?'], ['Nahi. Message likha hua milta hai, WhatsApp khulta hai, aur send aap dabate hain.', 'No. It writes the message and opens WhatsApp. You press send.']],
    [['Phone kho gaya to?', 'What if I lose my phone?'], ['Bina backup ke list chali jayegi. Isliye hafte mein ek baar Settings se backup file save karein. Usi se list wapas aati hai.', 'Without a backup the list is gone. Save a backup file from Settings once a week. That file brings the list back.']],
    [['Customer jawab na de to?', 'What if a customer never replies?'], ['Teesre din dobara, dasve din aakhri baar. Uske baad list aapko message bhejne ko nahi kehti.', 'It asks you to follow up on day 3 and once more on day 10. After that it stops.']],
    [['Kya computer par bhi chalega?', 'Does it work on a computer too?'], ['Haan, par phone aur computer ki list alag rehti hai. Ek hi jagah istemal karein.', 'Yes, but the phone and the computer keep separate lists. Use one of them.']]
  ];
  /* A salon or shop customer buys, a gym or coaching student joins */
  var BUY = { joinedT: ['{n}: kaam pakka ho gaya', '{n} bought'], joinedF: ['Kaam pakka', 'Bought'], joinedC: ['Pakka', 'Bought'], join: ['Kaam pakka ho gaya', 'They bought'],
    sum: ['{m} mein {a} logon ne poocha. {f} ko usi din jawab mila. {v} ka aana tay hua. {j} ka kaam pakka hua.', '{a} people asked in {m}. {f} got a reply the same day. {v} fixed a visit. {j} bought.'] };
  var LOG = { 'new': ['Enquiry likhi', 'Enquiry saved'], sent: ['Message bheja', 'Message sent'], later: ['Phir poochna hai: {x}', 'Ask again on {x}'], visit: ['Aana tay: {x}', 'Visit fixed: {x}'], missed: ['Nahi aaye', 'Did not come'], came: ['Aaye the', 'Came'], closed: ['Band kiya', 'Closed'], reopen: ['Phir baat shuru', 'Talking again'] };
  var lang = function () { return (S ? S.set.ui : first.ui) === 'hi' ? 'hi' : 'en'; };
  var pick = function (p) { return p[lang() === 'hi' ? 0 : 1]; };
  var t = function (k, v) { return pick(S && S.set.type !== 'gym' && S.set.type !== 'coaching' && BUY[k] || W[k]).replace(/\{(\w)\}/g, function (m, x) { return v && v[x] != null ? v[x] : m; }); };
  var today = function () { return R.iso(new Date()); }, stamp = function () { return new Date().toISOString(); };
  var shortDate = function (s) { var p = s.split('-'); return Number(p[2]) + ' ' + R.MONTHS[p[1] - 1].slice(0, 3); };
  var rupee = function (n) { return '₹' + n.toLocaleString('en-IN'); };
  var who = function (l) { return l.name || R.showPhone(l.phone); };

  /* ---------- page building: text only, never HTML ---------- */
  function h(tag, a) {
    var n = document.createElement(tag); a = a || {};
    Object.keys(a).forEach(function (k) { if (a[k] == null || a[k] === false) return; if (k.slice(0, 2) === 'on') n[k] = a[k]; else if (k === 'value') n.value = a[k]; else n.setAttribute(k, a[k] === true ? '' : a[k]); });
    for (var i = 2; i < arguments.length; i++) [arguments[i]].flat(Infinity).forEach(function (c) { if (c != null && c !== false) n.append(c); });
    return n;
  }
  var btn = function (text, cls, fn, more) { return h('button', Object.assign({ type: 'button', 'class': 'b ' + (cls || ''), onclick: fn }, more), text); };
  function field(label, el, hint) { return h('label', { 'class': 'f' }, label, hint ? [' ', h('small', {}, '(' + hint + ')')] : null, el); }
  function chips(label, list, value, fn) {
    var box = h('div', { 'class': 'chips' });
    list.forEach(function (c) { box.append(h('button', { type: 'button', 'aria-pressed': String(c[0] === value), onclick: function () { var on = this.getAttribute('aria-pressed') !== 'true'; [].forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', 'false'); }); this.setAttribute('aria-pressed', 'true'); if (!on && fn.off) { this.setAttribute('aria-pressed', 'false'); fn(''); } else fn(c[0]); } }, c[1])); });
    return h('fieldset', {}, h('legend', {}, label), box);
  }
  function error(el, text) { var id = el.id || (el.id = 'e' + Math.random().toString(36).slice(2)); var o = $(id + 'x'); if (o) o.remove(); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); if (!text) return; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id + 'x'); el.after(h('span', { 'class': 'err', id: id + 'x', role: 'alert' }, text)); el.focus(); }

  /* "a *b* c" shows b as Ad Studio's glowing word; split adds its rising letters */
  function big(text, split) {
    var i = 0, put = function (s) { return !split ? s : s.split(/(\s+)/).map(function (w) { return !w.trim() ? ' ' : h('span', { 'class': 'w' }, w.split('').map(function (c) { var e = h('span', { 'class': 'ch' }, c); e.style.setProperty('--i', i++); return e; })); }); };
    return text.split('*').map(function (s, k) { if (k % 2 === 0) return put(s); var b = h('b', { 'class': 'hi' }, s); if (!split) return b; var e = h('span', { 'class': 'ch' }, b); e.style.setProperty('--i', i); i += 3; return h('span', { 'class': 'w' }, e); });
  }
  function icon() { var N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 32 32'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', 'M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.8.8a3.3 3.3 0 0 0 2.2-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4Z'); s.append(p); return s; }

  /* ---------- asking Ad Studio: opens WhatsApp with a typed question. Never includes a customer's details. ---------- */
  function askUrl(msg) { var biz = S && !demo && S.set.biz, hi = lang() === 'hi'; return 'https://wa.me/' + AD + '?text=' + encodeURIComponent((hi ? 'Hi Ad Studio, ' : 'Hi Ad Studio, ') + (biz ? (hi ? biz + ' se. ' : 'this is ' + biz + '. ') : '') + msg); }
  function askList() { return h('ul', { 'class': 'asks' }, ASKS.map(function (a) { return h('li', {}, h('a', { href: askUrl(pick(a[1])), target: '_blank', rel: 'noopener' }, h('span', {}, pick(a[0])), icon())); })); }
  function faqs() { return h('div', { 'class': 'faq' }, FAQ.map(function (f) { return h('details', {}, h('summary', {}, pick(f[0])), h('p', {}, pick(f[1]))); })); }
  function number() { return h('p', { 'class': 'fine' }, t('askNo', { n: '+91 70164 01347' })); }
  function help() { sheet(t('ask'), [h('p', {}, t('askP')), askList(), number(), h('h2', {}, t('faqH')), faqs()]); }
  function helpBtn(short) { return h('button', { type: 'button', 'class': 'help', 'aria-label': t('ask'), onclick: help }, icon(), h('span', {}, t(short ? 'askS' : 'ask'))); }

  /* ---------- saving ---------- */
  function load() {
    if (demo) return;
    var raw; try { raw = localStorage.getItem(KEY); } catch (e) { saveFail = true; return; }
    if (!raw) { S = null; broken = false; return; }
    var d = R.readBackup(raw); if (d) { S = d; broken = false; } else { S = null; broken = true; }
  }
  function store() { if (demo) return true; try { localStorage.setItem(KEY, JSON.stringify(S)); saveFail = false; return true; } catch (e) { saveFail = true; return false; } }
  /* Always change the newest saved copy, so two open tabs do not undo each other */
  function change(fn) { var old = S; load(); if (!S) { S = old; if (broken) { draw(); return false; } } fn(S); var ok = store(); if (!ok) { load(); toast(t('noSave')); } draw(); return ok; }
  function lead(id) { return S.leads.filter(function (l) { return l.id === id; })[0]; }
  function act(id, fn, say) {
    var before, ok = change(function () { var l = lead(id); if (l) { before = JSON.stringify(l); fn(l); } });
    if (!before) { shut(); return; }
    if (ok) { var l = lead(id), m = typeof say === 'function' ? say(l) : say || (l.due ? t('next', { d: shortDate(l.due) }) : t('closed'));
      toast(m, function () { change(function (s) { s.leads = s.leads.map(function (x) { return x.id === id ? JSON.parse(before) : x; }); }); }); }
  }
  var timer; function place(d) { (d || document.body).append($('toast')); }
  function toast(text, undo) { clearTimeout(timer); place(document.querySelector('dialog[open]')); $('toast').replaceChildren(h('span', {}, text), undo ? h('button', { type: 'button', onclick: function () { $('toast').replaceChildren(); undo(); } }, t('undo')) : ''); timer = setTimeout(function () { $('toast').replaceChildren(); }, undo ? 8000 : 5000); }
  function file(name, text, type) { var u = URL.createObjectURL(new Blob([text], { type: type })), a = h('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }

  /* ---------- sheets ---------- */
  function sheet(title, body) {
    shut(); var back = document.activeElement;
    var d = h('dialog', { 'aria-label': title }, h('div', { 'class': 'top' }, h('h2', {}, title), btn(t('close'), 'plain', shut)), h('div', { 'class': 'pad' }, body));
    d.onclose = function () { if (d.contains($('toast'))) place(); d.remove(); if (openId && !wide() && !document.querySelector('dialog')) openId = null; if (back && back.isConnected) back.focus(); };
    document.body.append(d); d.showModal(); place(d); d.scrollTop = 0; return d;
  }
  function pane(title, body) { var p = $('pane'); if (!p) return false; p.replaceChildren(h('div', { 'class': 'top' }, h('h2', {}, title)), h('div', { 'class': 'pad' }, body)); p.scrollTop = 0; return true; }
  function shut() { var d = document.querySelector('dialog'); if (!wide()) openId = null; if (!d) return; place(); d.close(); d.remove(); }

  function form(l) {
    var f = { want: l ? l.want : '', source: l ? l.source : '' };
    var name = h('input', { autocomplete: 'off', value: l ? l.name : '', maxlength: 80 }), phone = h('input', { type: 'tel', inputmode: 'tel', autocomplete: 'off', value: l ? R.showPhone(l.phone) : '', maxlength: 24 }), want = h('input', { placeholder: t('orType'), value: f.want, maxlength: 80, autocomplete: 'off' }), note = h('input', { maxlength: 300, autocomplete: 'off' });
    var pickWant = function (v) { want.value = v; }; pickWant.off = true; var pickSrc = function (v) { f.source = v; }; pickSrc.off = true;
    var wants = chips(t('want'), R.TYPES[S.set.type].wants.map(function (w) { return [w, w]; }), f.want, pickWant); want.setAttribute('aria-label', t('want')); want.className = 'find';
    want.oninput = function () { wants.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === want.value)); }); }; wants.append(want);
    var go = function (e) {
      e.preventDefault(); var p = R.phone(phone.value); if (!p) return error(phone, t('badPhone')); error(phone);
      var same = S.leads.filter(function (x) { return x.phone === p && (!l || x.id !== l.id); })[0];
      if (same) { error(phone, t('dup') + ' ' + who(same)); $(phone.id + 'x').append(' ', btn(t('openIt'), '', function () { detail(same.id); })); return; }
      var v = { name: name.value.trim(), phone: p, want: want.value.trim(), source: f.source };
      if (l) { act(l.id, function (x) { Object.assign(x, v); }, t('saved')); detail(l.id); return; }
      v.id = window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'l' + Date.now() + Math.random().toString(36).slice(2); v.note = note.value;
      if (change(function (s) { s.leads.push(R.make(v, today(), stamp())); })) detail(v.id);
    };
    sheet(l ? t('edit') : t('add'), h('form', { onsubmit: go, novalidate: true }, field(t('name'), name), field(t('phone'), phone), wants,
      chips(t('src'), R.SOURCES.map(function (s) { return [s, s]; }), f.source, pickSrc), l ? null : field(t('note'), note, t('opt')),
      h('button', { 'class': 'b red wide', type: 'submit' }, t('save'))));
    if (!l) name.focus();
  }

  function detail(id) {
    var l = lead(id); if (!l) return; var d = today(), step = R.now(l, d), live = l.stage === 'open' || l.stage === 'visit', out = [];
    var win = t('join');
    var after = function () { if (lead(id)) detail(id); };
    var ask = function (title, rows, save) { sheet(title, h('form', { novalidate: true, onsubmit: function (e) { e.preventDefault(); save(); } }, rows, h('button', { 'class': 'b red wide', type: 'submit' }, t('save')), btn(t('cancel'), 'plain wide', after))); };
    var askDate = function (title, value, withTime, save) {
      var date = h('input', { type: 'date', min: d, value: value }), time = h('input', { type: 'time' });
      ask(title, [h('div', { 'class': withTime ? 'two' : '' }, field(t('date'), date), withTime ? field(t('time'), time, t('opt')) : null)], function () { if (!R.isDate(date.value) || date.value < d) return error(date, t('pastDate')); save(date.value, time.value); shut(); });
    };
    var bVisit = btn(t('visit'), '', function () { askDate(t('visit'), R.add(d, 1), true, function (v, tm) { act(id, function (x) { R.visit(x, v, tm, d, stamp()); }); }); });
    var bLater = btn(t(step === 'came' ? 'cameThink' : 'later'), '', function () { askDate(t('later'), R.add(d, 2), false, function (v) { act(id, function (x) { if (step === 'came') x.log.push({ t: stamp(), k: 'came', x: '' }); R.later(x, v, stamp()); }); }); });
    var bJoin = btn(win, '', function () { var a = h('input', { inputmode: 'numeric', maxlength: 9, autocomplete: 'off' }); ask(win, [field(t('amount'), a, t('opt'))], function () { if (R.amount(a.value) < 0) return error(a, t('badAmt')); act(id, function (x) { R.join(x, a.value, stamp()); }, t('joinedT', { n: who(l) })); shut(); }); });
    var bNo = btn(t('no'), '', function () { act(id, function (x) { R.close(x, 'no', stamp()); }, t('saidNo')); shut(); });
    out.push(h('p', { 'class': 'meta' }, [demo ? '' : R.showPhone(l.phone), l.want, l.source].filter(Boolean).join(', ')));
    if (l.pending) out.push(sentAsk(l, true));
    var tr = R.track(l, d); if (tr.length) out.push(track(tr));
    if (R.canMessage(l, d)) {
      var text = R.message(l, S.set, S.set.lang, d), box = h('textarea', { value: text, 'class': 'bubble', rows: 5 });
      out.push(text || l.asked ? h('p', {}, t('msgP')) : h('p', {}, t('notAsked')), h('div', { 'class': 'chat' }, field(t('msg'), box)),
        h('div', { 'class': 'acts' }, btn(t('openWa'), 'go', function () { openWa(id, box.value); }), callBtn(l)));
    } else if (live) out.push(h('h2', {}, t('came')), h('p', {}, R.day(l.visit.date, lang()) + (l.visit.time ? ', ' + R.clock(l.visit.time) : '')), callBtn(l));
    else out.push(h('p', {}, l.stage === 'joined' ? t('joinedF') + (l.amount ? ' ' + rupee(l.amount) : '') : t(l.why === 'no' ? 'saidNo' : 'quiet')));
    if (live) out.push(step === 'came' ? null : h('h2', {}, t('reply')), h('div', { 'class': 'stack' }, step === 'came' ? [bJoin, bLater, btn(t('cameNo'), '', function () { act(id, function (x) { R.missed(x, d, stamp()); }); after(); }), bNo] : [bVisit, bLater, bJoin, bNo]));
    else out.push(btn(t('reopen'), 'wide', function () { act(id, function (x) { R.reopen(x, d, stamp()); }); after(); }));
    var note = h('input', { maxlength: 300, autocomplete: 'off' });
    out.push(h('h2', {}, t('hist')), h('ul', { 'class': 'log' }, l.log.slice().reverse().map(function (e) {
      var x = e.x; if (e.k === 'later') x = shortDate(x); if (e.k === 'visit') { var p = x.split(' '); x = shortDate(p[0]) + (p[1] ? ', ' + R.clock(p[1]) : ''); } if (e.k === 'joined' && x) x = rupee(Number(x));
      return h('li', {}, h('span', {}, shortDate(R.iso(new Date(e.t)))), e.k === 'note' ? e.x : e.k === 'joined' ? t('joinedF') + (x ? ' ' + x : '') : pick(LOG[e.k] || [e.k, e.k]).replace('{x}', function () { return x; }));
    })), h('form', { onsubmit: function (e) { e.preventDefault(); if (!note.value.trim()) return error(note, t('needNote')); var v = note.value.trim(); act(id, function (x) { x.log.push({ t: stamp(), k: 'note', x: v }); }, t('saved')); detail(id); } }, field(t('note'), note), h('button', { 'class': 'b', type: 'submit' }, t('addNote'))),
      h('div', { 'class': 'acts' }, btn(t('edit'), 'plain', function () { form(l); }), btn(t('del'), 'plain', function () { var copy = JSON.stringify(lead(id)); shut(); if (change(function (s) { s.leads = s.leads.filter(function (x) { return x.id !== id; }); })) toast(t('gone'), function () { change(function (s) { s.leads.push(JSON.parse(copy)); }); }); })));
    if (wide() && $('pane')) { var dlg = document.querySelector('dialog'); if (dlg) shut(); openId = id; pane(who(l), out); mark(); } else { sheet(who(l), out); openId = id; }
  }
  function callBtn(l) { return demo ? null : h('a', { 'class': 'b', href: 'tel:+' + l.phone, 'aria-label': t('call') + ': ' + who(l) }, t('call')); }
  var STEP = { first: 's1', second: 's2', last: 's3', check: 'sCheck', visit: 'sVisit', came: 'sCame', missed: 'sMissed' };
  function track(items) { return h('ol', { 'class': 'track', 'aria-label': t('plan') }, items.map(function (x) { return h('li', { 'class': x.state }, h('b', {}, x.date === today() ? t('today') : shortDate(x.date)), h('span', {}, t(STEP[x.step] || 's1'))); })); }
  function mark() { document.querySelectorAll('.row').forEach(function (r) { r.classList.toggle('on', r.getAttribute('data-id') === openId); }); }
  function openWa(id, text) {
    var l = lead(id); if (!l) return; if (demo) { change(function () { lead(id).pending = true; }); toast(t('demoSend')); if (!wide()) shut(); return; } change(function () { var x = lead(id); if (x) x.pending = true; });
    var w = window.open(R.link(l, text), '_blank'); if (w) w.opener = null; shut();
  }
  function sentAsk(l, inside) {
    var end = function () { if (inside) shut(); };
    return h('div', { 'class': 'ask' }, h('b', {}, t('askSent', { n: who(l) })), h('div', { 'class': 'acts' },
      btn(t('yesSent'), 'go', function () { act(l.id, function (x) { if (x.pending) R.sent(x, today(), stamp()); }, function (x) { return x.due ? t('next', { d: shortDate(x.due) }) : t('quiet'); }); end(); }),
      btn(t('notSent'), '', function () { change(function () { var x = lead(l.id); if (x) delete x.pending; }); end(); })));
  }

  /* ---------- screens ---------- */
  function row(l, d) {
    var g = l.due ? R.gap(l.due, d) : 0, step = R.now(l, d), live = l.stage === 'open' || l.stage === 'visit', w;
    if (!live) w = shortDate(l.created);
    else if (step === 'came') { w = t('visitQ'); g = 0; }
    else if (g > 0) w = [h('b', {}, String(g)), t(g === 1 ? 'day' : 'days') + ' ' + t('late')];
    else if (g === 0) w = t(step === 'first' ? 'new_' : 'aaj');
    else if (g === -1) w = t('kal');
    else { var p = shortDate(l.due).split(' '); w = [h('b', {}, p[0]), p[1]]; }
    var last = l.log.filter(function (e) { return e.k === 'note'; }).pop();
    var line = l.stage === 'joined' ? t('joinedF') + (l.amount ? ' ' + rupee(l.amount) : '') : l.stage === 'closed' ? t(l.why === 'no' ? 'saidNo' : 'quiet')
      : l.stage === 'visit' && step !== 'came' ? pick(LOG.visit).replace('{x}', shortDate(l.visit.date) + (l.visit.time ? ', ' + R.clock(l.visit.time) : '')) : [l.want, last && last.x].filter(Boolean).join('. ') || l.source || R.showPhone(l.phone);
    return h('div', { 'data-id': l.id, 'class': 'row' + (live && g > 0 ? ' late' : '') + (live && g === 0 ? ' now' : '') }, h('div', { 'class': 'when' }, w), h('div', { 'class': 'who' },
      h('button', { type: 'button', 'class': 'open', onclick: function () { detail(l.id); } }, h('b', {}, who(l)), h('span', {}, line)),
      live && l.due <= d ? h('div', { 'class': 'acts' }, step === 'came' ? btn(t('came'), 'red', function () { detail(l.id); }) : btn(t('wa'), 'go', function () { detail(l.id); }, { 'aria-label': t('wa') + ': ' + who(l) }), callBtn(l)) : null));
  }
  var shown = 60;
  function rows(list, d) { var o = list.slice(0, shown).map(function (l) { return row(l, d); }); if (list.length > shown) o.push(h('div', { 'class': 'empty' }, btn(t('more'), '', function () { shown += 60; draw(); }))); return o; }
  function pToday() {
    var d = today(), due = R.due(S.leads, d), next = R.next(S.leads, d), n = due.length, out = [];
    S.leads.filter(function (l) { return l.pending && !(wide() && l.id === openId); }).forEach(function (l) { out.push(sentAsk(l)); });
    if (!demo && S.leads.length >= 5 && (!S.set.backup || R.gap(S.set.backup, d) >= 7)) out.push(h('div', { 'class': 'ask' }, h('b', {}, t('bkNag', { n: S.leads.length })), h('div', { 'class': 'acts' }, btn(t('bkDo'), '', backup))));
    if (!S.leads.length) out.push(h('div', { 'class': 'empty' }, h('b', {}, t('start')), h('p', {}, t('startP')), btn(t('add'), 'red', function () { form(); })));
    else {
      if (n) out.push(h('h2', { 'class': 'sec' }, t('now')), rows(due, d)); else out.push(h('div', { 'class': 'empty' }, h('b', {}, t('doneT')), h('p', {}, t('doneP'))));
      if (next.length) out.push(h('h2', { 'class': 'sec' }, t('soon')), next.slice(0, 10).map(function (l) { return row(l, d); }));
    }
    return [!S.leads.length ? t('start') : n === 0 ? t('none') : n === 1 ? t('one') : t('many', { n: n }), h('main', { 'class': 'page ruled' }, out)];
  }
  function pAll() {
    var d = today(), body = h('div', { 'class': 'page ruled' });
    var fill = function () {
      var q = find.toLowerCase().trim(), num = q.replace(/\D/g, ''), list = S.leads.filter(function (l) {
        if (q) return l.name.toLowerCase().indexOf(q) >= 0 || (num.length > 2 && l.phone.indexOf(num) >= 0) || l.want.toLowerCase().indexOf(q) >= 0;
        return filter === 'live' ? l.stage === 'open' || l.stage === 'visit' : l.stage === filter;
      }).sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : (a.due || '9') > (b.due || '9') ? 1 : a.created < b.created ? 1 : -1; });
      body.replaceChildren.apply(body, list.length ? rows(list, d) : [h('div', { 'class': 'empty' }, h('b', {}, t('noFind')))]);
    };
    var box = h('input', { 'class': 'find', type: 'search', value: find, oninput: function () { find = box.value; shown = 60; fill(); } });
    fill();
    var c = chips(t('all'), [['live', t('live')], ['joined', t('joinedF')], ['closed', t('closedF')]], filter, function (v) { filter = v; shown = 60; find = box.value = ''; fill(); }); c.firstChild.hidden = true;
    return [t('all'), h('main', { 'class': 'page' }, h('div', { 'class': 'pad' }, field(t('findL'), box), c), body)];
  }
  function pCounts() {
    month = month || today().slice(0, 7); var k = R.counts(S.leads, month), p = month.split('-'), m = R.MONTHS[p[1] - 1] + ' ' + p[0], a = k.total;
    var go = function (n) { var x = new Date(Number(p[0]), Number(p[1]) - 1 + n, 1, 12); month = R.iso(x).slice(0, 7); draw(); };
    return [m, h('main', { 'class': 'page' }, h('div', { 'class': 'pad' }, h('p', { 'class': 'sum' }, a.all ? t('sum', { m: m, a: a.all, f: a.fast, v: a.visit, j: a.joined }) + (a.amount ? ' ' + t('sumAmt', { r: rupee(a.amount) }) : '') : t('sumNone', { m: m })),
      a.all ? [h('div', { 'class': 'bars' }, [['asked', a.all], ['same', a.fast], ['fixed', a.visit], ['joinedC', a.joined]].map(function (x) { var b = h('i', {}); b.style.width = Math.max(x[1] ? 4 : 0, 100 * x[1] / a.all) + '%'; return h('div', {}, h('span', {}, t(x[0])), h('b', {}, String(x[1])), h('div', {}, b)); })), h('h2', {}, t('which')), h('table', {}, h('thead', {}, h('tr', {}, [t('from'), t('asked'), t('fixed'), t('joinedC')].map(function (x) { return h('th', { scope: 'col' }, x); }))), h('tbody', {}, k.by.map(function (r) { return h('tr', {}, h('th', { scope: 'row' }, r.source || t('unk')), [r.all, r.visit, r.joined].map(function (x) { return h('td', {}, String(x)); })); })))] : null,
      h('p', {}, t('sumP')), h('div', { 'class': 'acts' }, btn(t('prev'), '', function () { go(-1); }), month < today().slice(0, 7) ? btn(t('nxt'), '', function () { go(1); }) : null)))];
  }
  function setFields(v) {
    var biz = h('input', { value: v.biz || '', maxlength: 60, autocomplete: 'organization' }), me = h('input', { value: v.me || '', maxlength: 40, autocomplete: 'given-name' });
    biz.oninput = function () { v.biz = biz.value; }; me.oninput = function () { v.me = me.value; }; var rate = h('input', { value: v.rate || '', maxlength: 120, autocomplete: 'off', placeholder: t('rateEg') }); rate.oninput = function () { v.rate = rate.value; };
    return { biz: biz, els: [field(t('biz'), biz), field(t('me'), me, t('meP')), field(t('rate'), rate, t('rateP')), chips(t('type'), Object.keys(R.TYPES).map(function (k) { return [k, R.TYPES[k][lang()]]; }), v.type, function (x) { v.type = x; }), chips(t('mlang'), [['hi', 'Hinglish'], ['en', 'English']], v.lang, function (x) { v.lang = x; })] };
  }
  function backup() { var ok = change(function (s) { s.set.backup = today(); }); if (ok) file('enquiry-backup-' + today() + '.json', JSON.stringify(S), 'application/json'); }
  function restore(f) {
    if (!f) return; f.text().then(function (x) { var d = R.readBackup(x); if (!d) return toast(t('bkBad'));
      var put = function () { demo = false; S = clean(d); if (store()) { broken = false; toast(t('saved')); } else { load(); toast(t('noSave')); } shut(); tab = 'today'; draw(); };
      if (!S || !S.leads.length) return put();
      sheet(t('bkGet'), [h('p', {}, t('bkSure', { a: S.leads.length, b: d.leads.length })), h('div', { 'class': 'stack' }, btn(t('bkDo'), '', backup), btn(t('bkYes'), 'red', put), btn(t('cancel'), 'plain', shut))]);
    }, function () { toast(t('bkBad')); });
  }
  function clean(d) { var s = d.set; s.type = R.TYPES[s.type] ? s.type : 'other'; s.lang = s.lang === 'en' ? 'en' : 'hi'; s.ui = s.ui === 'en' ? 'en' : 'hi'; s.biz = String(s.biz || ''); s.me = String(s.me || ''); s.rate = String(s.rate || '').slice(0, 120); if (!R.isDate(s.backup)) delete s.backup; return d; }
  function picker(label, accept, fn) { var i = h('input', { type: 'file', accept: accept, hidden: true, onchange: function () { var f = i.files[0]; i.value = ''; fn(f); } }); return [btn(label, '', function () { i.click(); }), i]; }
  function importList() {
    var box = h('textarea', {}), out = h('div', { 'aria-live': 'polite' }), asked = true;
    var look = function (text) {
      var p = R.plan(text, S.leads); if (p.error) { out.replaceChildren(h('p', { 'class': 'err' }, t(p.error === 'empty' ? 'impEmpty' : 'impNoPhone'))); return; }
      out.replaceChildren(h('p', { 'class': 'sum' }, t('impSum', { a: p.ok.length, d: p.dup, b: p.bad.length })), p.bad.length ? h('p', {}, p.bad.slice(0, 5).join('; ')) : '', p.ok.length ? h('ul', { 'class': 'log' }, p.ok.slice(0, 3).map(function (l) { return h('li', {}, h('span', {}, ''), (l.name || '?') + ', ' + R.showPhone(l.phone)); })) : '',
        p.ok.length ? chips(t('impAsk'), [[true, t('impYes')], [false, t('impNo')]], asked, function (v) { asked = v; }) : '',
        p.ok.length ? btn(t('impDo', { a: p.ok.length }), 'red wide', function () {
          var n = 0; if (change(function (s) { R.plan(text, s.leads).ok.forEach(function (f, i) { f.id = 'i' + Date.now() + '-' + i; f.asked = asked; f.source = f.source.slice(0, 40); s.leads.push(R.make(f, today(), stamp())); n++; }); })) { shut(); tab = 'today'; draw(); toast(t('impDone', { a: n })); }
        }) : '');
    };
    sheet(t('imp'), [h('p', {}, t('impP')), picker(t('impFile'), '.csv,text/csv,text/plain', function (f) { if (!f) return; if (f.size > 2e6) { out.replaceChildren(h('p', { 'class': 'err' }, t('impBig'))); return; } f.text().then(look); }), h('br'), h('br'), field(t('impPaste'), box), btn(t('impLook'), 'wide', function () { look(box.value); }), h('br'), h('br'), out]);
  }
  function pSet() {
    var v = Object.assign({}, S.set), f = setFields(v), time = h('input', { type: 'time', value: '11:00' });
    return [t('set'), h('main', { 'class': 'page' }, h('div', { 'class': 'pad' },
      h('h2', {}, S.set.biz), h('form', { novalidate: true, onsubmit: function (e) { e.preventDefault(); if (!v.biz.trim()) return error(f.biz, t('needBiz')); change(function (s) { ['biz', 'me', 'rate', 'type', 'lang'].forEach(function (k) { s.set[k] = v[k]; }); }) && toast(t('saved')); } }, f.els, h('button', { 'class': 'b red', type: 'submit' }, t('save'))),
      h('h2', {}, t('bk')), h('p', {}, t('bkP')), h('p', {}, S.set.backup ? t('bkLast', { d: shortDate(S.set.backup) }) : t('bkNever')), h('div', { 'class': 'acts' }, btn(t('bkDo'), 'red', backup), picker(t('bkGet'), '.json,application/json', restore)),
      h('h2', {}, t('rem')), h('p', {}, t('remP')), field(t('time'), time), btn(t('remDo'), '', function () { file('enquiry-reminder.ics', R.ics(time.value || '11:00', today(), t('remT')), 'text/calendar'); }),
      h('h2', {}, t('imp')), h('p', {}, t('impP')), btn(t('imp'), '', importList),
      h('h2', {}, t('exp')), btn(t('expDo'), '', function () { file('enquiries-' + today() + '.csv', R.toCsv(S.leads), 'text/csv'); }),
      h('h2', {}, t('inst')), h('p', {}, t('instP')), h('p', {}, t('priv')), h('h2', {}, t('ask')), h('p', {}, t('askP')), askList(), number(), h('a', { 'class': 'b plain', href: SITE, rel: 'noopener', target: '_blank' }, t('by'))))];
  }
  function swap() { if (S) change(function (s) { s.set.ui = lang() === 'hi' ? 'en' : 'hi'; }); else { first.ui = lang() === 'hi' ? 'en' : 'hi'; first.lang = first.ui; draw(); } }
  function logo(link) { var a = [h('span', { 'class': 'mark', 'aria-hidden': 'true' }), h('span', {}, 'Ad Studio', h('small', {}, 'Enquiries'))]; return link ? h('a', { 'class': 'logo', href: SITE, 'aria-label': 'Ad Studio' }, a) : h('span', { 'class': 'logo' }, a); }
  function langBtn() { return h('button', { type: 'button', 'class': 'lang', onclick: swap }, lang() === 'hi' ? 'English' : 'Hinglish'); }
  function langs() { return h('div', { 'class': 'langs', role: 'group', 'aria-label': 'Language' }, ['en', 'hi'].map(function (k) { return h('button', { type: 'button', 'aria-pressed': String(lang() === k), onclick: function () { if (lang() !== k) swap(); } }, k === 'en' ? 'English' : 'Hinglish'); })); }

  /* ---------- opening page ---------- */
  var ASK = { gym: ['Hi, monthly fees kitni hai?', 'Hi, what are your monthly fees?', 'Star Fitness', 'Membership', 'Monthly fees ₹1,500 hai', 'Monthly fees are ₹1,500'], salon: ['Hello, bridal makeup ka kya rate hai?', 'Hello, what do you charge for bridal makeup?', 'Roop Salon', 'Bridal makeup', 'Bridal makeup ₹8,000 se shuru hai', 'Bridal makeup starts at ₹8,000'], coaching: ['Class 10 maths ka batch kab hai?', 'When is the Class 10 maths batch?', 'Vidya Classes', 'Class 10 maths', 'Naya batch 5 January se hai, shaam 5 baje', 'The new batch starts on 5 January at 5 pm'] };
  var show = { type: 'gym', n: 0 };
  function demoCard() {
    var card = h('section', { 'class': 'demo', 'aria-label': t('tryIt') }), T = today(), L = lang(), a, l;
    var fill = function (fresh) {
      a = ASK[show.type]; l = { name: 'Neha', want: a[3], asked: true, stage: 'open', log: [] };
      var days = [T, R.add(T, 3), R.add(T, 10)], steps = ['first', 'second', 'last'], names = ['s1', 's2', 's3'];
      var msgs = steps.slice(0, show.n).map(function (st, i) { l.step = st; return h('div', { 'class': 'turn' + (fresh && i === show.n - 1 ? ' fresh' : '') }, i ? h('time', {}, shortDate(days[i])) : null, h('p', { 'class': 'out' }, R.message(l, { biz: a[2], me: 'Ravi', type: show.type, rate: a[L === 'hi' ? 4 : 5] }, L, T))); });
      var chat = h('div', { 'class': 'chat' }, h('time', {}, t('today')), h('p', { 'class': 'in' }, a[L === 'hi' ? 0 : 1]), msgs);
      card.replaceChildren(chips(t('type'), Object.keys(ASK).map(function (k) { return [k, R.TYPES[k][L]]; }), show.type, function (k) { show = { type: k, n: 0 }; fill(); }),
        chat, h('ol', { 'class': 'track' }, days.map(function (d, i) { return h('li', { 'class': i < show.n ? 'done' : i === show.n ? 'due' : 'next' }, h('b', {}, i ? shortDate(d) : t('today')), h('span', {}, t(names[i]))); })),
        h('div', { 'class': 'step' }, btn(t(['d1', 'd2', 'd3', 'd4'][show.n]), show.n === 3 ? '' : 'go', function () { show.n = show.n === 3 ? 0 : show.n + 1; fill(true); card.querySelector('.step button').focus({ preventScroll: true }); }), h('span', { 'aria-live': 'polite' }, show.n === 3 ? t('stop') : '')));
      card.querySelector('legend').className = 'hide'; chat.scrollTop = chat.scrollHeight;
    };
    fill(); return card;
  }
  function start() {
    if (broken) return;
    var v = first, prev = h('p', { 'class': 'out' }), see = function () { prev.textContent = R.message({ name: 'Neha', want: R.TYPES[v.type].wants[0], asked: true, stage: 'open', step: 'first', log: [] }, { biz: v.biz.trim() || t('biz'), me: v.me, rate: v.rate, type: v.type }, v.lang, today()); };
    var f = setFields(v), form = h('form', { novalidate: true, onsubmit: function (e) { e.preventDefault(); if (!v.biz.trim()) return error(f.biz, t('needBiz')); demo = false; S = { app: 'enquiry-register', set: Object.assign({}, v, { biz: v.biz.trim() }), leads: [] }; if (!store()) { S = null; draw(); toast(t('noSave')); return; } shut(); tab = 'today'; draw(); scrollTo(0, 0); } },
      f.els, h('p', { 'class': 'lbl' }, t('prevMsg')), h('div', { 'class': 'chat' }, prev), h('button', { 'class': 'b red wide', type: 'submit' }, t('begin')));
    form.addEventListener('input', see); form.addEventListener('click', function () { setTimeout(see); }); see(); sheet(t('setT'), [form, h('p', {}, t('priv')), h('a', { 'class': 'stuck', href: askUrl(pick(ASKS[0][1])), target: '_blank', rel: 'noopener' }, icon(), t('stuck'))]); f.biz.focus();
  }
  function sample() {
    var T = today(), at = function (n) { return new Date(Date.now() + n * 864e5).toISOString(); }, k = 0, hi = lang() === 'hi';
    var mk = function (name, want, source, ago, note) { return R.make({ id: 's' + (++k), name: name, phone: '9100000000' + (k < 10 ? '0' : '') + k, want: want, source: source, note: note }, R.add(T, -ago), at(-ago)); };
    var neha = mk('Neha Sharma', 'Membership', 'Instagram', 0, hi ? 'Shaam ka time chahiye' : 'Wants evening hours'), amit = R.sent(mk('Amit Verma', 'Personal training', 'Google', 5), R.add(T, -5), at(-5)), pooja = R.visit(R.sent(mk('Pooja Rathore', 'Yoga', 'Walk-in', 3), R.add(T, -3), at(-3)), R.add(T, 1), '18:30', T, at(-1)),
      karan = R.visit(mk('Karan Joshi', 'Membership', 'Friend', 4), R.add(T, -1), '', R.add(T, -4), at(-4)), sana = R.later(R.sent(mk('Sana Khan', 'Zumba', 'Instagram', 6), R.add(T, -6), at(-6)), R.add(T, 4), at(-2)), dev = R.join(R.visit(R.sent(mk('Dev Patel', 'Membership', 'Instagram', 9), R.add(T, -9), at(-9)), R.add(T, -7), '', R.add(T, -8), at(-8)), '2500', at(-6)), ritu = R.close(R.sent(mk('Ritu Jain', 'Membership', 'Google', 8), R.add(T, -8), at(-8)), 'no', at(-7));
    demo = true; S = { app: 'enquiry-register', set: { biz: 'Star Fitness', me: 'Ravi', rate: hi ? 'Monthly fees ₹1,500 hai' : 'Monthly fees are ₹1,500', type: 'gym', lang: lang(), ui: lang() }, leads: [neha, amit, pooja, karan, sana, dev, ritu] }; tab = 'today'; openId = null; draw(); scrollTo(0, 0);
  }
  function leave() { shut(); demo = false; openId = null; first.ui = lang(); S = null; load(); draw(); scrollTo(0, 0); }
  function jump(id) { return function (e) { e.preventDefault(); $(id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }; }
  var risen = false;
  function landing() {
    var h1 = h('h1', { 'aria-label': t('h1').replace(/\*/g, '') }, big(t('h1'), true)), links = [['try', 'navTry'], ['how', 'navHow'], ['ask', 'navAsk']];
    if (risen) h1.classList.add('up'); else setTimeout(function () { risen = true; h1.classList.add('up'); }, 60);
    /* The questions are WhatsApp links themselves, so the floating button steps aside there */
    setTimeout(function () { var q = $('ask'), f = document.querySelector('.fab'); if (q && f && window.IntersectionObserver) new IntersectionObserver(function (e) { f.classList.toggle('away', e[0].isIntersecting); }, { rootMargin: '0px 0px -35% 0px' }).observe(q); });
    return h('div', { 'class': 'land' },
      h('header', { 'class': 'nav' }, logo(true), h('nav', { 'class': 'links', 'aria-label': 'Sections' }, links.map(function (l) { return h('a', { href: '#' + l[0], onclick: jump(l[0]) }, t(l[1])); })), broken ? helpBtn() : btn(t('begin1'), 'red small', start, { 'class': 'b red small' })),
      h('main', {},
        h('section', { 'class': 'sec hero', 'data-s': 'hero' }, langs(), h('p', { 'class': 'eyebrow' }, t('eye')), h1, h('p', { 'class': 'lede' }, t('lead')),
          h('div', { 'class': 'acts' }, broken ? picker(t('bkGet'), '.json,application/json', restore) : [btn(t('look'), 'red', sample), btn(t('begin1'), '', start)]),
          broken ? h('p', { 'class': 'warn', role: 'alert' }, t('broken')) : h('p', { 'class': 'note' }, t('noSign')),
          h('a', { 'class': 'cue', href: '#try', onclick: jump('try') }, h('span', { 'class': 'cue-line', 'aria-hidden': 'true' }), t('scroll'))),
        h('section', { 'class': 'sec try', id: 'try', 'data-s': 'demo' }, h('div', { 'class': 'say' }, h('p', { 'class': 'eyebrow' }, t('navTry')), h('h2', {}, big(t('demoH'))), h('p', { 'class': 'lede' }, t('demoP'))), demoCard()),
        h('section', { 'class': 'sec mid', id: 'how', 'data-s': 'how' }, h('p', { 'class': 'eyebrow' }, t('navHow')), h('h2', {}, big(t('howH'))), h('div', { 'class': 'how' }, ['how1', 'how2', 'how3'].map(function (k) { return h('div', { 'class': 'panel' }, h('h3', {}, t(k)), h('p', {}, t(k + 'p'))); }))),
        h('section', { 'class': 'sec doubts', id: 'ask', 'data-s': 'doubts' }, h('div', { 'class': 'panel' }, h('p', { 'class': 'eyebrow' }, 'WhatsApp'), h('h2', {}, big(t('askH'))), h('p', {}, t('askP')), askList(), number()), h('div', { 'class': 'panel' }, h('h3', {}, t('faqH')), faqs()))),
      h('footer', {}, h('a', { href: SITE, rel: 'noopener' }, t('by')), broken ? null : picker(t('bkGet'), '.json,application/json', restore)),
      h('a', { 'class': 'fab', href: askUrl(pick(ASKS[0][1])), target: '_blank', rel: 'noopener', 'aria-label': t('fab') }, icon(), h('span', {}, t('fab'))));
  }
  function draw() {
    var app = $('app'); document.documentElement.lang = lang() === 'hi' ? 'hi-Latn' : 'en';
    var warn = saveFail ? h('div', { 'class': 'warn', role: 'alert' }, t('noSave')) : '';
    if (window.SCENE) SCENE.show(!S); if (!S) { app.className = ''; app.replaceChildren(warn, landing()); return; }
    var w = wide(), P = { today: pToday, all: pAll, counts: pCounts, set: pSet }[tab](), tabs = function (k) { return h('button', { type: 'button', 'aria-current': tab === k ? 'page' : null, onclick: function () { tab = k; shown = 60; openId = null; draw(); scrollTo(0, 0); } }, t(k)); };
    app.className = 'app' + (w ? ' split' : '');
    app.replaceChildren(h('nav', { 'class': 'bar' }, logo(), h('div', {}, tabs('today'), tabs('all'), h('button', { type: 'button', 'class': 'red', onclick: function () { form(); } }, t('add')), tabs('counts'), tabs('set')), helpBtn(), langBtn()),
      h('div', { 'class': 'col' }, demo ? h('div', { 'class': 'demobar' }, h('span', {}, t('demoBar')), btn(t('begin1'), '', function () { leave(); if (!S) start(); }), btn(t('close'), 'plain', leave)) : '', h('header', { 'class': 'cover' }, h('div', { 'class': 'cov' }, logo(), h('div', {}, helpBtn(true), langBtn())), h('p', {}, S.set.biz), h('h1', {}, big(P[0]))), warn, P[1]), w ? h('aside', { id: 'pane', 'aria-live': 'off' }) : '');
    if (w) { if (!lead(openId)) { var f = R.due(S.leads, today())[0] || R.next(S.leads, today())[0]; openId = f ? f.id : null; } if (openId) detail(openId); else pane(t('choose'), []); }
  }
  wideQ.addEventListener('change', function () { shut(); draw(); });

  var seenDay = today();
  window.addEventListener('storage', function (e) { if (!demo && (e.key === KEY || e.key === null)) { load(); draw(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S && (tab === 'today' || seenDay !== today())) { seenDay = today(); load(); draw(); } });
  load(); if (S) clean(S); draw();
  if (navigator.storage && navigator.storage.persist && S) navigator.storage.persist().catch(function () {});
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
