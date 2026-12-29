/* DükkanPro: ortak prototip motoru. Sahte veri, eylemler, geri al, sayaç, görev kontrolü, akış oynatıcı.
   Yönler (v0..v4) yalnız görünümü yazar; veriyi hep DP eylemleriyle değiştirir ki ölçüm adil olsun. */
(() => {
'use strict';
const VIN = { transit:'WF0XXXTTGXKA12345', spark:'KL1MF3CE4DC012345', volvo:'YV1FS3KC8D1234567', egea:'ZFA35600005678901' };
const C = (id, name, phone) => ({ id, name, phone });
const V = (id, plate, make, model, year, km, cid, vin) => ({ id, plate, make, model, year, km, cid, vin: vin || ('NM0' + String(id).padStart(2, '0') + 'XTTPABC' + (10000 + id * 137)) });
const L = (name, price, kind = 'iscilik', qty = 1, partId = null) => ({ id: 0, name, price, kind, qty, partId });
const P = (amount, method, at) => ({ id: 0, amount, method, at });
const TODAY = '2026-12-28';

const seed = () => {
  const s = {
    user: 'Mehmet', role: 'sahip', online: true, today: TODAY, now: '10:24',
    customers: [
      C(1,'Ahmet Yılmaz','0532 000 45 67'), C(2,'Çelik Otomotiv','0212 000 00 11'), C(3,'Kuzey Nakliyat','0216 000 21 08'),
      C(4,'Mehmet Demir','0555 000 88 77'), C(5,'Zeynep Arslan','0555 000 11 22'), C(6,'Ali Vural','0533 000 30 40'),
      C(7,'Fatma Şen','0542 000 71 15'), C(8,'Oğuz Kargo','0216 000 60 60'), C(9,'İsmail Koç','0536 000 12 90'),
      C(10,'Güneş Taksi','0530 000 34 34'), C(11,'Elif Aydın','0505 000 27 18'), C(12,'Hakan Usta','0537 000 09 09'),
      C(13,'Sibel Öztürk','0544 000 55 21'), C(14,'Yıldız Çiçekçilik','0212 000 47 47')],
    vehicles: [
      V(1,'06 BKN 353','Fiat','Egea',2019,96400,1,VIN.egea), V(2,'06 KL 5803','Volvo','S60',2013,214300,2,VIN.volvo),
      V(3,'25 ZK 822','Ford','Transit',2019,187250,3,VIN.transit), V(4,'34 DN 166','Chevrolet','Spark',2013,142800,4,VIN.spark),
      V(5,'34 KLM 47','Renault','Clio',2017,118600,5), V(6,'16 BV 908','Volkswagen','Golf',2015,163900,6),
      V(7,'34 PNR 62','Toyota','Corolla',2020,71200,7), V(8,'34 EZ 4410','Fiat','Doblo',2018,231700,8),
      V(9,'41 AC 219','Opel','Astra',2012,198400,9), V(10,'34 TGN 34','Fiat','Egea',2021,302500,10),
      V(11,'34 DLR 905','Hyundai','i20',2022,38900,11), V(12,'59 KS 771','Peugeot','301',2016,155000,12),
      V(13,'34 VRT 18','Honda','Civic',2018,104300,13), V(14,'34 YCB 560','Citroën','Berlingo',2017,176800,14),
      V(15,'34 KZY 303','Ford','Transit',2016,268900,3), V(16,'34 OGZ 12','Renault','Master',2020,143700,8)],
    parts: [
      ['Balata takımı ön','BP-1042','Bosch',4,2,780,1250],['Balata takımı arka','BP-1077','Bosch',2,2,690,1100],['Fren diski ön','BD-2210','Brembo',2,2,1450,2100],
      ['Yağ filtresi','W 712/75','Mann',1,5,90,150],['Hava filtresi','C 25 114','Mann',3,4,120,220],['Polen filtresi','CU 2442','Mann',1,3,130,240],
      ['Motor yağı 5W-30 (lt)','HX8-5W30','Shell',26,12,190,280],['Antifriz (lt)','G12+','Petronas',14,6,85,140],['Buji','FR7DC+','Bosch',12,8,95,170],
      ['Akü 60 Ah','S4-005','Bosch',1,2,2650,3600],['Silecek lastiği','AR-550','Bosch',0,4,110,190],['Triger seti','CT1028','Contitech',1,1,2300,3400],
      ['Debriyaj seti','3000-951','Sachs',1,1,5200,6900],['Amortisör ön','G8803','Monroe',2,2,1750,2500],['Rot başı','TRW-1184','TRW',3,2,320,520],
      ['Ampul H7','H7-55W','Osram',9,6,60,110]
    ].map((p, i) => ({ id: i + 1, name: p[0], code: p[1], brand: p[2], qty: p[3], min: p[4], buy: p[5], sell: p[6] })),
    jobs: [], expenses: [], log: [], photos: {},
    // esnafın en sık yaptığı işler: tek dokunuşla eklenebilir hazır kalemler (son kullanılan fiyatla)
    quick: [['Yağ + filtre bakımı',2450,'iscilik'],['Ön balata değişimi',1250,'iscilik'],['Arka balata değişimi',1100,'iscilik'],['Balans + rot ayarı',900,'iscilik'],['Akü değişimi',3600,'parca'],['Arıza tespit',500,'iscilik'],['Far ampulü',110,'parca'],['Klima gazı',1400,'iscilik'],['Lastik sök-tak (4)',800,'iscilik'],['Triger seti',5200,'iscilik'],['Amortisör ön (çift)',5000,'parca'],['Buji takımı',680,'parca']].map((q, i) => ({ id: i + 1, name: q[0], price: q[1], kind: q[2] })),
    complaints: ['Fren sesi var','Yağ ve filtre bakımı','Periyodik bakım','Alt takım sesi','Elektrik arızası','Lastik ve balans','Klima soğutmuyor','Motor ışığı yandı','Çekiş düşük','Su eksiltiyor'],
    places: ['Kaldırma 1','Kaldırma 2','Kaldırma 3','Bahçe','Dışarıda'], staff: ['Mehmet','Serkan','Emre'],
    plateSuggest: '34 FDJ 285'
  };
  const J = (no, vid, status, complaint, opened, lines, pays, x = {}) => s.jobs.push({ id: no, no, vid, status, complaint, opened, lines, pays, note: '', place: '', usta: 'Mehmet', due: '', delivered: '', ...x });
  J(231,3,'bekliyor','Debriyaj kaçırıyor','2026-12-24',[L('Debriyaj sök-tak',2850),L('Debriyaj seti',5900,'parca')],[],{ note:'Debriyaj seti bekleniyor, Sachs', place:'Bahçe', usta:'Serkan', due:'2026-12-29' });
  J(232,4,'tamirde','Alt takım gıcırtısı','2026-12-26',[L('Rot başı',520,'parca',2),L('Rot ayarı',880)],[],{ place:'Kaldırma 2', usta:'Serkan', due:'2026-12-28' });
  J(233,2,'hazir','Periyodik bakım','2026-12-26',[L('Yağ + filtre bakımı',2450)],[P(1000,'nakit','2026-12-26')],{ place:'Bahçe', due:'2026-12-28' });
  J(234,1,'yeni','Frenlerde ses var','2026-12-28',[],[],{ due:'2026-12-28' });
  J(235,6,'tamirde','Motor ışığı yandı','2026-12-27',[L('Arıza tespit',500),L('Buji',170,'parca',4)],[],{ place:'Kaldırma 1', usta:'Emre', due:'2026-12-28' });
  J(236,8,'tamirde','Su eksiltiyor','2026-12-27',[L('Devirdaim değişimi',1900),L('Antifriz (lt)',140,'parca',5)],[P(1000,'havale','2026-12-27')],{ place:'Kaldırma 3', usta:'Serkan', due:'2026-12-29' });
  J(237,10,'yeni','Yağ ve filtre bakımı','2026-12-28',[],[],{ due:'2026-12-28', usta:'Emre' });
  J(238,13,'hazir','Klima soğutmuyor','2026-12-27',[L('Klima gazı',1400)],[],{ place:'Bahçe', usta:'Emre', due:'2026-12-28' });
  J(239,14,'bekliyor','Alt takım sesi','2026-12-25',[L('Amortisör ön (çift)',5000,'parca')],[P(2000,'kart','2026-12-25')],{ note:'Amortisör yarın gelecek', place:'Dışarıda', due:'2026-12-30' });
  J(240,12,'teklif','Triger değişimi','2026-12-27',[L('Triger seti',5200),L('Devirdaim',1450,'parca')],[],{});
  J(241,11,'teklif','Boya ve kaporta, sağ ön çamurluk','2026-12-26',[L('Çamurluk boya',4500)],[],{});
  const D = (no, vid, c, day, lines, pays) => J(no, vid, 'teslim', c, day, lines, pays, { delivered: day });
  D(230,5,'Lastik ve balans','2026-12-28',[L('Lastik sök-tak (4)',800),L('Balans + rot ayarı',900)],[P(1700,'kart','2026-12-28')]);
  D(229,7,'Periyodik bakım','2026-12-28',[L('Yağ + filtre bakımı',2450)],[P(2450,'nakit','2026-12-28')]);
  D(228,15,'Fren sesi var','2026-12-22',[L('Ön balata değişimi',1250),L('Fren diski ön',2100,'parca',2)],[P(1200,'havale','2026-12-22')]);
  D(227,15,'Yağ ve filtre bakımı','2026-12-15',[L('Yağ + filtre bakımı',3000)],[]);
  D(226,16,'Akü bitik','2026-12-21',[L('Akü değişimi',3600,'parca')],[P(2000,'havale','2026-12-21')]);
  D(225,9,'Çekiş düşük','2026-12-19',[L('Arıza tespit',500),L('Hava akış sensörü',2200,'parca')],[P(2700,'nakit','2026-12-19')]);
  D(224,1,'Periyodik bakım','2026-06-14',[L('Yağ + filtre bakımı',2100)],[P(2100,'nakit','2026-06-14')]);
  D(223,4,'Fren sesi var','2026-09-03',[L('Ön balata değişimi',1050)],[P(1050,'nakit','2026-09-03')]);
  s.expenses.push({ id: 1, what: 'Yedek parça: devirdaim', amount: 1100, at: TODAY, jobId: 236 }, { id: 2, what: 'Çay, yemek', amount: 320, at: TODAY, jobId: null });
  s.log.push({ at:'09:58', who:'Emre', what:'34 TGN 34 kabul edildi' }, { at:'09:41', who:'Mehmet', what:'34 PNR 62 teslim, 2.450 ₺ nakit' }, { at:'09:12', who:'Serkan', what:'34 KLM 47 teslim, 1.700 ₺ kart' }, { at:'08:55', who:'Mehmet', what:'06 BKN 353 kabul edildi' });
  let n = 1; s.jobs.forEach(j => { j.lines.forEach(l => l.id = n++); j.pays.forEach(p => p.id = n++); });
  s.seq = n + 100; s.no = 242;
  return s;
};

let S = seed(), undoStack = [], hooks = {}, root;
const params = new URLSearchParams(location.hash.slice(1));      // #d=phone&s=ana&job=232&bare=1
const device = ['phone','tablet','desktop'].includes(params.get('d')) ? params.get('d') : 'phone';
const uid = () => ++S.seq;
const find = (a, id) => a.find(x => x.id === +id);
const norm = t => String(t ?? '').toLocaleLowerCase('tr').replace(/[ıİi̇]/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c').replace(/\s+/g,' ').trim();
const tight = t => norm(t).replace(/[^a-z0-9]/g, '');

const DP = window.DP = {
  device, params, seedToday: TODAY,
  get s() { return S; }, get hooks() { return hooks; }, pick: q => pick(q),
  /* okuma */
  job: id => find(S.jobs, id), vehicle: id => find(S.vehicles, id), customer: id => find(S.customers, id), part: id => find(S.parts, id),
  jv: j => find(S.vehicles, j.vid), jc: j => find(S.customers, find(S.vehicles, j.vid)?.cid),
  total: j => j.lines.reduce((a, l) => a + l.price * l.qty, 0), paid: j => j.pays.reduce((a, p) => a + p.amount, 0),
  left: j => Math.max(0, DP.total(j) - DP.paid(j)),
  over: j => Math.max(0, DP.paid(j) - DP.total(j)),   // fazla alınan: kalem silinince iade edilecek para
  open: () => S.jobs.filter(j => !['teslim','teklif','iptal'].includes(j.status)),
  jobsOf: vid => S.jobs.filter(j => j.vid === +vid).sort((a, b) => b.opened.localeCompare(a.opened)),
  carsOf: cid => S.vehicles.filter(v => v.cid === +cid),
  debt: cid => S.jobs.filter(j => j.status === 'teslim' && DP.jc(j)?.id === +cid).reduce((a, j) => a + DP.left(j), 0),   // veresiye: teslim edilmiş, kalanı olan
  debtors: () => S.customers.map(c => ({ c, debt: DP.debt(c.id) })).filter(x => x.debt > 0).sort((a, b) => b.debt - a.debt),
  low: () => S.parts.filter(p => p.qty < p.min),
  till: (day = TODAY) => { const r = { nakit: 0, kart: 0, havale: 0, toplam: 0, gider: 0 };
    S.jobs.forEach(j => j.pays.filter(p => p.at === day).forEach(p => { r[p.method] += p.amount; r.toplam += p.amount; }));
    r.gider = S.expenses.filter(e => e.at === day).reduce((a, e) => a + e.amount, 0); r.net = r.toplam - r.gider; return r; },
  search: q => { const n = norm(q), t = tight(q); if (!t) return { vehicles: [], customers: [], jobs: [], parts: [] };
    const hit = (...f) => f.some(x => norm(x).includes(n) || tight(x).includes(t));
    return { vehicles: S.vehicles.filter(v => hit(v.plate, v.make + ' ' + v.model, v.vin, DP.customer(v.cid)?.name)), customers: S.customers.filter(c => hit(c.name, c.phone)),
      jobs: S.jobs.filter(j => hit(DP.jv(j).plate, j.complaint, '#' + j.no, DP.jc(j)?.name)), parts: S.parts.filter(p => hit(p.name, p.code, p.brand)) }; },
  byPlate: p => S.vehicles.find(v => tight(v.plate) === tight(p)),
  STATUS: { yeni:'Yeni', tamirde:'Tamirde', bekliyor:'Parça bekliyor', hazir:'Hazır', teslim:'Teslim edildi', teklif:'Teklif', iptal:'İptal' },
  /* yazma: her biri tek geri-al adımı; dönen değer yeni kayıt */
  newJob({ plate = '', make = '', model = '', name = '', phone = '', complaint = '', km = 0, status = 'tamirde', note = '' }) { return act('kabul', () => {
    let v = DP.byPlate(plate);
    if (!v) { let c = S.customers.find(c => phone && tight(c.phone) === tight(phone)); if (!c) { c = C(uid(), name || (phone ? 'İsimsiz' : 'Müşteri yok'), phone); S.customers.push(c); }
      v = V(uid(), plate.toLocaleUpperCase('tr'), make || 'Marka', model || 'yazılmadı', '', +km || 0, c.id); if (!make) { v.make = ''; v.model = ''; } S.vehicles.push(v); }
    else if (phone || name) { const c = DP.customer(v.cid); if (phone) c.phone = phone; if (name) c.name = name; }
    if (km) v.km = +km;
    const j = { id: S.no, no: S.no++, vid: v.id, status, complaint, opened: TODAY, lines: [], pays: [], note, place: '', usta: S.user, due: TODAY, delivered: '' };
    S.jobs.push(j); log(`${v.plate} kabul edildi`); return j; }); },
  addLine(jobId, { name, price = 0, qty = 1, kind = 'iscilik', partId = null }) { return act('kalem', () => { const j = DP.job(jobId), l = { id: uid(), name, price: +price || 0, qty: +qty || 1, kind, partId };
    if (partId) DP.part(partId).qty -= l.qty; j.lines.push(l); if (j.status === 'yeni') j.status = 'tamirde'; log(`${DP.jv(j).plate}: ${name} eklendi`); return l; }); },
  setLine(jobId, lineId, patch) { return act('kalem düzeltildi', () => Object.assign(find(DP.job(jobId).lines, lineId), patch)); },
  removeLine(jobId, lineId) { return act('kalem silindi', () => { const j = DP.job(jobId), l = find(j.lines, lineId); if (l.partId) DP.part(l.partId).qty += l.qty; j.lines = j.lines.filter(x => x !== l); }); },
  setJob(jobId, patch) { return act('iş düzeltildi', () => { const j = DP.job(jobId); Object.assign(j, patch); if (patch.status) log(`${DP.jv(j).plate}: ${DP.STATUS[patch.status]}`); return j; }); },
  pay(jobId, amount, method = 'nakit') { return act('para alındı', () => { const j = DP.job(jobId); amount = Math.min(+amount || 0, DP.left(j)); if (amount <= 0) return null; const p = { id: uid(), amount, method, at: TODAY }; j.pays.push(p); log(`${DP.jv(j).plate}: ${DP.tl(amount)} ${method}`); return p; }); },
  deliver(jobId) { return act('teslim edildi', () => { const j = DP.job(jobId); j.status = 'teslim'; j.delivered = TODAY; j.place = ''; log(`${DP.jv(j).plate} teslim edildi`); return j; }); },
  collect(cid, amount, method = 'nakit') { return act('borç alındı', () => { let r = Math.min(+amount || 0, DP.debt(cid)); const t = r; S.jobs.filter(j => j.status === 'teslim' && DP.jc(j)?.id === +cid && DP.left(j) > 0).sort((a, b) => a.opened.localeCompare(b.opened)).forEach(j => { const x = Math.min(r, DP.left(j)); if (x > 0) { j.pays.push({ id: uid(), amount: x, method, at: TODAY }); r -= x; } }); log(`${DP.customer(cid).name}: ${DP.tl(t)} borç alındı (${method})`); return t; }); },
  stock(partId, delta) { return act('stok', () => { const p = DP.part(partId); p.qty = Math.max(0, p.qty + delta); log(`${p.name}: stok ${p.qty}`); return p; }); },
  addPart(p) { return act('parça eklendi', () => { const x = { id: uid(), code: '', brand: '', qty: 0, min: 1, buy: 0, sell: 0, ...p }; S.parts.push(x); return x; }); },
  setCustomer(id, patch) { return act('müşteri düzeltildi', () => Object.assign(DP.customer(id), patch)); },
  addCustomer(p) { return act('müşteri eklendi', () => { const c = C(uid(), p.name || 'İsimsiz', p.phone || ''); S.customers.push(c); return c; }); },
  setVehicle(id, patch) { return act('araç düzeltildi', () => Object.assign(DP.vehicle(id), patch)); },
  addExpense(what, amount, jobId = null) { return act('gider yazıldı', () => { const e = { id: uid(), what, amount: +amount || 0, at: TODAY, jobId }; S.expenses.push(e); return e; }); },
  addPhoto(jobId) { return act('fotoğraf', () => (S.photos[jobId] = (S.photos[jobId] || 0) + 1)); },
  undo() { const u = undoStack.pop(); if (u) { const { online, user } = S; S = Object.assign(JSON.parse(u.snap), { online, user }); DP.toast(`Geri alındı: ${u.label}`); DP.render(); } return !!u; },
  group(label, fn) { const snap = JSON.stringify(S); grouping++; try { return fn(); } finally { grouping--; undoStack.push({ label, snap }); after(); } },   // birkaç eylem = tek geri al
  /* biçim */
  tl: n => Math.round(n).toLocaleString('tr-TR') + ' ₺', num: n => Math.round(n).toLocaleString('tr-TR'),
  day: d => !d ? '' : d === TODAY ? 'bugün' : new Date(d + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
  esc: t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]),
  norm, tight,
  fmtPlate: t => { const m = tight(t).toUpperCase().match(/^(\d{1,2})([A-Z]{0,3})(\d{0,5})$/); return m ? [m[1], m[2], m[3]].filter(Boolean).join(' ') : String(t).toLocaleUpperCase('tr'); },
  plate: (p, cls = '') => `<span class="plate ${cls}"><i>TR</i><b>${DP.esc(p)}</b></span>`,
  icon: (n, size = 20) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[n] || ICONS.dot}"/></svg>`,
  /* gezinme: her tam sayfa DP.go, her panel/pencere/sayfa altı DP.sheet ile açılır; ikisi de "ekran" sayılır */
  view: { name: params.get('s') || 'ana', p: Object.fromEntries(params), sheet: null, sp: {} }, stack: [],
  go(name, p = {}, { replace = false } = {}) { if (!replace) DP.stack.push({ name: DP.view.name, p: DP.view.p }); const same = DP.view.name === name && JSON.stringify(DP.view.p) === JSON.stringify(p); DP.view = { name, p, sheet: null, sp: {} }; if (!same) bump('screens'); DP.render(); },
  back() { if (DP.view.sheet) return DP.close(); const b = DP.stack.pop(); DP.view = { ...(b || { name: 'ana', p: {} }), sheet: null, sp: {} }; bump('screens'); DP.render(); },
  sheet(name, sp = {}) { if (DP.view.sheet !== name) bump('screens'); DP.view.sheet = name; DP.view.sp = sp; DP.render(); },
  close() { DP.view.sheet = null; DP.view.sp = {}; DP.render(); },
  toast(msg, undo = false) { let t = document.getElementById('dp-toast'); if (!t) { t = document.createElement('div'); t.id = 'dp-toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.innerHTML = `<span>${DP.esc(msg)}</span>${undo ? '<button data-a="_undo">Geri al</button>' : ''}`; t.className = 'on'; clearTimeout(t._t); t._t = setTimeout(() => t.className = '', undo ? 8000 : 2600); },
  scan(cb) { if (link.follow) return 0; return setTimeout(() => cb(S.plateSuggest), 700); },       // kamera taklidi: 0,7 sn sonra plakayı okur
  /* kurulum: DP.mount({ render(){ return html }, actions:{ ad(el, data){} }, input:{ ad(value, el){} }, submit:{} , keys(e){} , flows:{phone:{T1:[...]}} }) */
  mount(h) { hooks = h; root = document.getElementById('app'); document.documentElement.dataset.d = device; if (params.get('bare')) document.documentElement.dataset.bare = 1; hooks.init?.(); DP.render(); post('ready', { flows: Object.keys(hooks.flows?.[device] || {}) }); },
  render() { if (!root) return; const a = document.activeElement, id = a?.id, sel = a && 'selectionStart' in a ? safe(() => [a.selectionStart, a.selectionEnd]) : null;
    const keep = {}; document.querySelectorAll('[data-keep]').forEach(e => keep[e.dataset.keep] = [e.scrollTop, e.scrollLeft]);
    muteScroll = performance.now() + 120; root.innerHTML = hooks.render();
    document.querySelectorAll('[data-keep]').forEach(e => { const k = keep[e.dataset.keep]; if (k) { e.scrollTop = k[0]; e.scrollLeft = k[1]; } last.set(e, [e.scrollTop, e.scrollLeft]); });
    if (id) { const n = document.getElementById(id); if (n && n !== document.activeElement) { n.focus({ preventScroll: true }); if (sel) safe(() => n.setSelectionRange(...sel)); } }
    else { const af = document.querySelector('[data-focus]'); if (af && !document.documentElement.dataset.bare) af.focus({ preventScroll: true }); }
    hooks.after?.(); check(); link.later(); },
  count: { taps: 0, chars: 0, screens: 1, scroll: 0 }, done: {},
  reset(full = true) { S = seed(); undoStack = []; DP.stack = []; DP.done = {}; DP.count = { taps: 0, chars: 0, screens: 1, scroll: 0 }; if (full) { DP.view = { name: 'ana', p: {}, sheet: null, sp: {} }; hooks.init?.(); } const t = document.getElementById('dp-toast'); if (t) t.className = ''; DP.render(); post('count'); },
  play, TASKS: {
    T1: { title: 'Araç geldi, baştan sona', text: '34 FDJ 285 ilk kez geliyor. Telefonu 0532 000 55 66. Şikayeti: fren sesi var. Ön balata değişti, 1.250 ₺ nakit alındı, araç teslim edildi.',
      ok: s => { const v = DP.byPlate('34FDJ285'); const j = v && s.jobs.find(j => j.vid === v.id); return !!j && tight(DP.customer(v.cid).phone) === '05320005566' && /fren/i.test(j.complaint) && DP.total(j) === 1250 && DP.left(j) === 0 && j.pays[0]?.method === 'nakit' && j.status === 'teslim'; } },
    T2: { title: 'İşe parça ekle', text: '34 DN 166 tamirde. Raftan "Balata takımı ön" (1.250 ₺) ekle; stok 4’ten 3’e düşsün.',
      ok: s => s.jobs.find(j => j.no === 232).lines.some(l => l.partId === 1 && l.price * l.qty === 1250) && DP.part(1).qty === 3 },
    T3: { title: 'Kalanı al, teslim et', text: '06 KL 5803 hazır. Kalan 1.450 ₺’yi kartla al ve aracı teslim et.',
      ok: s => { const j = s.jobs.find(j => j.no === 233); return DP.left(j) === 0 && j.status === 'teslim' && j.pays.at(-1).method === 'kart'; } },
    T4: { title: 'Borç al (eksik)', text: 'Kuzey Nakliyat geldi. Eski işlerden borcu var; 5.000 ₺ havale yaptı, yaz.',
      ok: s => s.jobs.filter(j => DP.jc(j)?.id === 3).flatMap(j => j.pays).filter(p => p.at === TODAY && p.method === 'havale').reduce((a, p) => a + p.amount, 0) === 5000 },
    T5: { title: 'Parçası geldi', text: '25 ZK 822 parça bekliyordu, parça geldi. Durumunu "Tamirde" yap.', ok: s => s.jobs.find(j => j.no === 231).status === 'tamirde' },
    T6: { title: 'Rafa parça koy', text: 'Yağ filtresinden 5 tane alındı. Stoğu 1’den 6’ya çıkar.', ok: () => DP.part(4).qty === 6 }
  }
};
let enterAt = -1e3, grouping = 0, muteScroll = 0; const last = new WeakMap();
const safe = f => { try { return f(); } catch { return null; } };
const log = what => S.log.unshift({ at: S.now, who: S.user, what });
function act(label, fn) { if (grouping) return fn(); const snap = JSON.stringify(S); const r = fn(); undoStack.push({ label, snap }); if (undoStack.length > 60) undoStack.shift(); after(); return r; }
const after = () => queueMicrotask(() => DP.render());
const post = (type, x = {}) => { if (parent !== window) parent.postMessage({ dp: 1, type, id: params.get('id') || '', count: DP.count, done: DP.done, ...x }, '*'); };
const bump = (k, n = 1) => { DP.count[k] += n; post('count'); };
function check() { if (link.follow) return; for (const [k, t] of Object.entries(DP.TASKS)) if (!DP.done[k] && safe(() => t.ok(S))) { DP.done[k] = { ...DP.count }; post('done', { task: k }); } }

/* olaylar: data-a="eylem" (dokunma), data-i="ad" (yazma), form data-s="ad" */
const HIT = 'button,a,input,select,textarea,label,[data-a]';
document.addEventListener('click', e => { const el = e.target.closest?.(HIT); if (!el || el.disabled) return;
  if (el.closest('[data-key]')) bump('chars', +el.closest('[data-key]').dataset.key || 1);   // ekrandaki tuş takımı = yazı sayılır, dokunma değil
  else if (el.tagName !== 'LABEL' && performance.now() - enterAt > 60) bump('taps');   // Enter ile basılan düğme tek dokunma sayılır
  const a = e.target.closest('[data-a]'); if (!a) return; if (a.tagName === 'A') e.preventDefault();
  const n = a.dataset.a; if (n === '_undo') return DP.undo(); if (n === '_back') return DP.back(); if (n === '_close') return DP.close();
  if (n === '_go') { const { a: _, to, ...p } = a.dataset; return DP.go(to, p); } if (n === '_sheet') { const { a: _, to, ...p } = a.dataset; return DP.sheet(to, p); }
  const f = hooks.actions?.[n]; if (f) f(a, a.dataset, e); else console.warn('BAĞLI DEĞİL data-a=', n); });
const len = new WeakMap();
document.addEventListener('focusin', e => { if ('value' in e.target) len.set(e.target, String(e.target.value).length); });
document.addEventListener('input', e => { const el = e.target; if (el.tagName === 'SELECT' || /checkbox|radio|range/.test(el.type)) { hooks.input?.[el.dataset.i]?.(el.type === 'checkbox' ? el.checked : el.value, el, e); return; }
  if (e.inputType !== undefined || el._dp) { if (!/^delete/.test(e.inputType || '')) bump('chars', e.data ? e.data.length : 1); } hooks.input?.[el.dataset.i]?.(el.value, el, e); });
document.addEventListener('submit', e => { e.preventDefault(); hooks.submit?.[e.target.dataset.s]?.(new FormData(e.target), e.target); });
document.addEventListener('keydown', e => { if (['Enter','ArrowDown','ArrowUp','Tab','Escape'].includes(e.key) || /^F\d+$/.test(e.key) || e.ctrlKey || e.metaKey) { if (!['Control','Meta','Shift'].includes(e.key)) bump('taps'); if (e.key === 'Enter') enterAt = performance.now(); }
  if (hooks.keys?.(e) === true) e.preventDefault(); else if (e.key === 'Escape' && DP.view.sheet) DP.close(); });
document.addEventListener('scroll', e => { const el = e.target === document ? document.scrollingElement : e.target; const p = last.get(el) || [0, 0]; const d = Math.abs(el.scrollTop - p[0]) + Math.abs(el.scrollLeft - p[1]); last.set(el, [el.scrollTop, el.scrollLeft]); if (performance.now() > muteScroll && d) bump('scroll', d / innerHeight); }, true);
addEventListener('message', e => { const m = e.data; if (!m || !m.dpc) return; if (m.cmd === 'reset') DP.reset(); if (m.cmd === 'play') play(m.task, m.speed); if (m.cmd === 'go') { DP.view = { name: m.s, p: m.p || {}, sheet: null, sp: {} }; DP.render(); } if (m.cmd === 'stop') playing = 0; if (m.cmd === 'link') { link.on = !!m.on; link.follow = false; } if (m.cmd === 'follow') { clearTimeout(link.t); link.follow = link.on && !running; } if (m.cmd === 'sync') link.apply(m); });

/* birlikte gezme: kullanıcının dokunduğu çerçeve (öncü) her değişiklikte veriyi ve ortak dilde yerini yollar; diğerleri kendi tasarımındaki aynı yere gider.
   Yön dosyası iki kanca verir: where() -> { s, job, c, v, part, line, amt, q, m, d } ve show(yer) -> karşılığı yoksa false (en yakını gösterilir). Sözlük: BRIEF.md */
let running = 0;
const link = { on: false, follow: false, t: 0, key: '',
  later() { if (!link.on || link.follow || running || !link.lead) return; clearTimeout(link.t); link.t = setTimeout(link.send, 50); },
  send() { if (!link.on || link.follow || running) return; const at = safe(() => hooks.where?.()) || { s: 'ana' }, snap = JSON.stringify(S), key = JSON.stringify(at) + snap; if (key === link.key) return; link.key = key; post('sync', { at, snap }); },
  apply(m) { if ((!link.on && !m.force) || running) return; clearTimeout(link.t); link.follow = true; link.lead = false; link.key = '';
    const old = JSON.stringify(S), count = DP.count, done = DP.done; if (m.snap && old !== m.snap) { undoStack.push({ label: 'son işlem', snap: old }); if (undoStack.length > 60) undoStack.shift(); S = JSON.parse(m.snap); }
    const t = document.getElementById('dp-toast'); if (t) t.className = ''; DP.count = { ...count }; let ok = false;
    try { ok = hooks.show ? hooks.show(m.at) !== false : false; DP.render(); } catch (e) { console.error('eşleme', e); }
    DP.count = m.count ? { ...m.count } : count; DP.done = m.done ? { ...m.done } : done; post('synced', { ok, at: m.at }); if (!link.on) link.follow = false; } };
const lead = e => { if (!e.isTrusted || !link.on) return; if (!link.lead || link.follow) { link.follow = false; link.lead = true; post('lead'); } link.later(); };
['pointerdown', 'keydown', 'input', 'click'].forEach(t => document.addEventListener(t, lead, true));
['input', 'click', 'keyup'].forEach(t => document.addEventListener(t, e => e.isTrusted && link.later()));

/* akış oynatıcı. Adımlar: 'metin' = görünen metni içeren düğmeye dokun; '#id' ya da '[..]' = seçici; ['yaz', seçici, değer]; ['tus', 'Enter']; ['bekle', ms] */
let playing = 0;
/* yan yana iki çerçeve oynarken tarayıcı odağı yalnız birine verir; oynatıcı bu yüzden son odaklanan kutuyu kendisi tutar */
let vf = null; const realFocus = HTMLElement.prototype.focus;
HTMLElement.prototype.focus = function (o) { vf = this; if (!link.follow) realFocus.call(this, o); };   // izleyen çerçeve odağı kapmaz
for (const P of [HTMLInputElement, HTMLTextAreaElement]) { const sec = P.prototype.select; P.prototype.select = function () { if (!link.follow) sec.call(this); }; }   // select() de odak kapar
document.addEventListener('click', e => { if (!e.target.closest?.('input,textarea,label')) vf = null; }, true);
const focused = () => { const a = document.activeElement; if (a && a !== document.body) return a; if (!vf) return a || document.body; return vf.isConnected ? vf : (vf.id && document.getElementById(vf.id)) || document.body; };
const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
const pick = sel => { if (/^[#.\[]/.test(sel)) return [...document.querySelectorAll(sel)].find(vis); const n = norm(sel), all = [...document.querySelectorAll(HIT)].filter(e => vis(e) && !e.disabled); return all.find(e => norm(e.innerText) === n || norm(e.getAttribute('aria-label') || '') === n) || all.filter(e => norm(e.innerText).includes(n)).sort((a, b) => a.innerText.length - b.innerText.length)[0]; };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function play(task, speed) { running++; link.follow = false; try { return await play0(task, speed); } finally { running--; } }
async function play0(task, speed = 1) { const steps = hooks.flows?.[device]?.[task]; const me = ++playing || (playing = 1); if (!steps) { post('played', { task, error: 'akış yok' }); return { error: 'akış yok' }; }
  DP.reset(); const warns = []; const dot = document.getElementById('dp-dot') || Object.assign(document.createElement('div'), { id: 'dp-dot' }); document.body.append(dot); const T = ms => wait(ms / speed); await T(500);
  const fail = m => { dot.className = ''; const r = { task, error: m, count: { ...DP.count }, warns }; post('played', r); return r; };
  let byKey = false;   // Tab ile gelinen kutuya ayrıca dokunma sayılmaz
  for (const st of steps) { if (me !== playing) return fail('durduruldu'); const [op, sel, val] = Array.isArray(st) ? st : ['dokun', st];
    if (op === 'bekle') { await T(+sel); continue; }
    if (op === 'tus') { byKey = sel === 'Tab'; focused().dispatchEvent(new KeyboardEvent('keydown', { key: sel, bubbles: true, cancelable: true, ctrlKey: !!val })); if (sel === 'Enter') { const f = focused().form; if (f) f.requestSubmit(); } await T(450); continue; }
    let el; for (let i = 0; i < 25 && !(el = pick(sel)); i++) await wait(80); if (!el) return fail('bulunamadı: ' + sel);
    let r = el.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) { warns.push('kaydırma gerekti: ' + sel); muteScroll = 0; el.scrollIntoView({ block: 'center', inline: 'center' }); await wait(60); r = el.getBoundingClientRect(); }
    const x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y); if (top && !el.contains(top) && !top.contains(el)) return fail('üstü kapalı: ' + sel);
    if (Math.min(r.width, r.height) < (device === 'desktop' ? 26 : 44)) warns.push(`küçük hedef ${Math.round(r.width)}×${Math.round(r.height)}: ${sel}`);
    dot.style.left = x + 'px'; dot.style.top = y + 'px'; dot.className = 'on'; await T(380); dot.className = 'on hit';
    if (!el.isConnected) el = pick(sel) || el; if (op !== 'yaz') byKey = false; if (op === 'yaz') { if (focused() !== el) { el.focus({ preventScroll: true }); if (!el.matches('[data-focus]') && !byKey) bump('taps'); } el._dp = 1; const id = el.id;
      for (const ch of String(val)) { const n = (id && document.getElementById(id)) || document.activeElement; n.value += ch; n.dispatchEvent(new InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' })); await T(45); } }
    else (el.isConnected ? el : pick(sel) || el).click(); await T(420); dot.className = 'on'; }
  await wait(120); check(); dot.className = ''; const r = { task, ok: !!DP.done[task], count: { ...(DP.done[task] || DP.count) }, warns }; post('played', r); return r; }

const ICONS = { dot:'M12 12h.01', back:'M15 5l-7 7 7 7', next:'M9 5l7 7-7 7', down:'M5 9l7 7 7-7', up:'M5 15l7-7 7 7', plus:'M12 5v14M5 12h14', minus:'M5 12h14', x:'M6 6l12 12M18 6L6 18', check:'M4 12.5l5 5L20 6.5',
  search:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', car:'M4 16v-4l2.2-5.4A2 2 0 018 5.3h8a2 2 0 011.8 1.3L20 12v4M4 12h16M3 16h18v2.5h-3V16M6 16v2.5H3V16M7 14h1M16 14h1',
  user:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 20c1-4 4.5-5.500 8-5.500s7 1.500 8 5.500', users:'M9 5a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM2.500 19c.8-3.500 3.500-5 6.500-5s5.700 1.500 6.500 5M16 5.500a3.300 3.300 0 010 6.300M18 14.500c2 .7 3.200 2.300 3.600 4.500',
  box:'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', wrench:'M14.500 6.500a4 4 0 015-1.500l-2.700 2.700 1.500 1.500L21 6.500a4 4 0 01-5.300 5L8 19.200a2 2 0 01-3-3l7.700-7.500a4 4 0 011.800-2.200z', cash:'M3 6h18v12H3zM12 9.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5zM6 12h.01M18 12h.01',
  card:'M3 6h18v12H3zM3 10h18M6 15h4', bank:'M4 9l8-5 8 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18', camera:'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 100 7 3.500 3.500 0 000-7z', mic:'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5.500 11a6.500 6.500 0 0013 0M12 17.500V21', phone:'M5 4h4l1.500 5-2.500 1.500a12 12 0 005.500 5.500L15 13.500l5 1.500v4a1.500 1.500 0 01-1.500 1.500C11 20 4 13 3.500 5.500A1.500 1.500 0 015 4z',
  msg:'M4 5h16v11H9l-5 4z', chart:'M4 20V10M10 20V4M16 20v-7M21 20H3', list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', board:'M4 4h4.500v16H4zM10 4h4.500v10H10zM16 4h4v13h-4z', gear:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800',
  clock:'M12 3.500a8.500 8.500 0 100 17 8.500 8.500 0 000-17zM12 7.500V12l3 2', undo:'M8 5L4 9l4 4M4 9h10a5.500 5.500 0 010 11H9', edit:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', trash:'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', print:'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z', share:'M12 15V4M8 8l4-4 4 4M5 12v8h14v-8', pin:'M12 3a6 6 0 00-6 6c0 4.500 6 11.500 6 11.500S18 13.500 18 9a6 6 0 00-6-6zM12 7.500a1.500 1.500 0 100 3 1.500 1.500 0 000-3z',
  bolt:'M13 3L5 13.500h6L10 21l8-10.500h-6z', drop:'M12 3.500S6 10.500 6 14.500a6 6 0 0012 0c0-4-6-11-6-11z', disc:'M12 3.500a8.500 8.500 0 100 17 8.500 8.500 0 000-17zM12 9a3 3 0 100 6 3 3 0 000-6z', doc:'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', key:'M8 11a4 4 0 100 8 4 4 0 000-8zM11 12l8-8M16 7l2.500 2.500', wifi:'M3 9.500a13 13 0 0118 0M6 13a8.500 8.500 0 0112 0M9 16.500a4 4 0 016 0M12 19.500h.01', home:'M4 11l8-7 8 7M6 9.500V20h12V9.500', more:'M5 12h.01M12 12h.01M19 12h.01', scan:'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16', back2:'M9 5v4H5' };
})();
