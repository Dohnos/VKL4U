// Spuštění: npm run test:rules  (vyžaduje Javu; spustí emulátory Firestore + Storage)
// Ověří pravidla Firestore/Storage stejným REST požadavkem, jaký posílá web (src/scripts/leads.ts)
const P = 'demo-v4u', FS = `http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`, ST = `http://127.0.0.1:9199/v0/b/${P}.appspot.com/o`;
const toF = (v) => typeof v === 'boolean' ? { booleanValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(toF) } } : { stringValue: String(v) };
const lead = (o = {}) => ({ id: 'test-' + Math.random().toString(36).slice(2), createdAt: new Date().toISOString(), service: 'Vyklizení bytu', city: 'Olomouc',
  address: '', size: '2+1 / 2+kk', floor: '3. patro', lift: false, valuables: 'ano', timing: 'Do týdne', note: 'Test', name: 'Jan Test', phone: '+420 777 000 111',
  email: '', contactVia: 'Telefon', estimate: '7000–9000 Kč', source: '', page: '/poptavka/', utm: '', photos: [], status: 'new', ...o });
const post = async (l, extra = {}) => {
  const fields = Object.fromEntries(Object.entries(l).map(([k, v]) => [k, toF(v)])); fields.createdAt = { timestampValue: l.createdAt }; Object.assign(fields, extra);
  return (await fetch(`${FS}/leads?documentId=${l.id}&key=x`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) })).status;
};
const r = {};
r['platná poptávka → 200'] = await post(lead());
r['bez jména → 403'] = await post(lead({ name: '' }));
r['krátký telefon → 403'] = await post(lead({ phone: '123' }));
r['cizí pole → 403'] = await post(lead(), { admin: { booleanValue: true } });
r['status jiný než new → 403'] = await post(lead({ status: 'done' }));
r['staré datum → 403'] = await post(lead({ createdAt: '2020-01-01T00:00:00Z' }));
r['čtení bez přihlášení → 403'] = (await fetch(`${FS}/leads`)).status;
const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
r['fotka jpeg → 200'] = (await fetch(`${ST}?name=${encodeURIComponent('leads/abc/foto-1.jpg')}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: jpg })).status;
r['text místo fotky → 403'] = (await fetch(`${ST}?name=${encodeURIComponent('leads/abc/foto-2.jpg')}`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'x' })).status;
r['jiný název souboru → 403'] = (await fetch(`${ST}?name=${encodeURIComponent('leads/abc/hack.php')}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: jpg })).status;
let ok = true;
for (const [k, v] of Object.entries(r)) { const exp = Number(k.split('→ ')[1]); const pass = v === exp; ok &&= pass; console.log(pass ? 'OK  ' : 'FAIL', k, '=', v); }
process.exit(ok ? 0 : 1);
