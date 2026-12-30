// 귀문 계정 서버 (Supabase Edge Function). 표는 schema.sql, 하는 일은 core.js
// 열쇠는 Supabase 가 함수에 넣어 주는 환경값에서만 읽음. 이 파일에 적지 않기
// @ts-nocheck
import { handle, readBody, LIM } from './core.js';
const URL_ = Deno.env.get('SUPABASE_URL'), KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const FROM = (Deno.env.get('GM_ORIGIN') || 'https://youngchoulchoi-cpu.github.io').split(',');
const q = async (path, o = {}) => { const r = await fetch(`${URL_}/rest/v1/${path}`, { ...o, headers: { apikey: KEY, authorization: `Bearer ${KEY}`, 'content-type': 'application/json', ...(o.headers || {}) } }); if (!r.ok) throw new Error(`db ${r.status}`); const t = await r.text(); return t ? JSON.parse(t) : null };
const E = encodeURIComponent, rpc = (f, a) => q('rpc/' + f, { method: 'POST', body: JSON.stringify(a) }), row = a => a && { ...a, made: Date.parse(a.made) };
const db = {
  acc: async k => row((await q(`gm_acc?key=eq.${E(k)}&limit=1`))[0]),
  accNew: (a, d) => rpc('gm_join', { p_key: a.key, p_name: a.name, p_ph: a.ph, p_rh: a.rh, p_d: d }),
  accSet: (id, v) => q(`gm_acc?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify(v) }),
  accDel: id => q(`gm_acc?id=eq.${id}`, { method: 'DELETE' }),
  rec: async id => (await q(`gm_rec?id=eq.${id}&select=ver,d`))[0],
  save: (id, ver, d) => rpc('gm_save', { p_id: id, p_ver: ver, p_d: d }),
  sesNew: (h, id, exp) => q('gm_ses', { method: 'POST', body: JSON.stringify({ h, id, exp: new Date(exp).toISOString() }) }),
  sesAcc: async (h, now) => { const s = (await q(`gm_ses?h=eq.${E(h)}&exp=gt.${E(new Date(now).toISOString())}&select=gm_acc(*)`))[0]; return s ? row(s.gm_acc) : null },
  sesDel: h => q(`gm_ses?h=eq.${E(h)}`, { method: 'DELETE' }),
  sesWipe: id => q(`gm_ses?id=eq.${id}`, { method: 'DELETE' }),
  hit: (k, s, m) => rpc('gm_try', { p_k: k, p_sec: s, p_max: m }),
  unhit: k => q(`gm_hit?k=eq.${E(k)}`, { method: 'DELETE' }),
};
Deno.serve(async r => {
  const o = r.headers.get('origin') || '', h = { 'access-control-allow-origin': FROM.includes(o) ? o : FROM[0], 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST', vary: 'origin', 'content-type': 'application/json', 'cache-control': 'no-store' };
  const say = v => new Response(JSON.stringify(v), { headers: h });
  if (r.method === 'OPTIONS') return new Response('', { headers: h });
  if (r.method !== 'POST') return say({ e: 'bad' });
  if (+(r.headers.get('content-length') || 0) > LIM.body * 1.4) return say({ e: 'big' });
  const ip = (r.headers.get('cf-connecting-ip') || r.headers.get('x-forwarded-for') || '?').split(',')[0].trim();
  try { const b = await readBody(await r.text()); return say(b.e ? b : await handle(b, db, ip)) } catch (e) { console.error(String(e && e.message || e)); return say({ e: 'srv' }) }
});
