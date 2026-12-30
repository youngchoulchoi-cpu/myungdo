// @ts-nocheck
// 자동으로 묶은 파일(tools/mksrv.js). core.js 와 index.ts 를 고칠 것
/* 귀문 계정 서버의 알맹이. 저장하는 곳(db)만 밖에서 받아, 실제 서버(index.ts)와 시험 서버(mock.js)가 같은 코드를 씀
   하는 일: join 만들기 · login 들어가기 · load 받기 · save 올리기 · logout · pass 비밀번호 바꾸기 · reset 복구 코드로 다시 정하기 · drop 지우기
   답: {ok:1,...} 또는 {e:'까닭'} */
const LIM = { body: 2_000_000, rec: 1_500_000, ch: 40, days: 180, it: 600_000 };
const te = new TextEncoder(), td = new TextDecoder();
const b64 = a => { let s = ''; for (const v of new Uint8Array(a)) s += String.fromCharCode(v); return btoa(s) };
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const sha = async s => b64(await crypto.subtle.digest('SHA-256', te.encode(s)));
/* 비밀번호와 복구 코드: 저마다 다른 소금을 친 느린 해시로만 남김 */
async function slow(p, salt, it) { const k = await crypto.subtle.importKey('raw', te.encode(p.normalize('NFC')), 'PBKDF2', false, ['deriveBits']); return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(salt), iterations: it }, k, 256)) }
const mkHash = async (p, it) => { const s = b64(rnd(16)); return `${it}.${s}.${await slow(p, s, it)}` };
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d };
const okHash = async (p, h) => { const [it, s, v] = h.split('.'); return same(await slow(p, s, +it), v) };
const AB = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', code = () => [...rnd(12)].map((v, i) => (i && i % 4 === 0 ? '-' : '') + AB[v & 31]).join('');
const str = (v, n) => typeof v === 'string' && v.length > 0 && v.length <= n;
const NAME = /^[0-9a-zA-Z_가-힣]{2,16}$/, key = u => u.normalize('NFC').toLowerCase();
/* 비밀번호 길이만 봄: 8~64자, 이름과 같지 않고 한 글자만 되풀이하지 않을 것 */
const okPw = (p, u) => str(p, 64) && p.length >= 8 && !/^(.)\1+$/.test(p) && (!u || key(p) !== key(u));
/* 있을 수 없는 기록: 레벨이 경험치·잡은 수·한 시간과 맞지 않음. 게임(g_safe.js)이 올리기 전에 같은 규칙으로 고치므로 정직한 기록은 걸리지 않음 */
const NEEDXP=(()=>{const K=[[2,500],[3,1500],[4,3750],[5,7875],[6,14175],[7,22680],[8,32900],[9,44400],[10,57700],[15,176000],[20,540000],[25,1640000],[30,4200000],[40,17500000],[50,55000000],[60,150000000],[70,360000000],[80,830000000],[90,1800000000],[99,3520000000]],a=[0,0];for(let l=2;l<100;l++){const i=Math.max(1,K.findIndex(k=>k[0]>=l)),[x,p]=K[i-1],[y,q]=K[i];a[l]=l===x?p:Math.round(p*Math.pow(q/p,(l-x)/(y-x)))}/* 레벨마다 필요한 양이 앞 레벨보다 줄지 않게 꺾인 곳을 낮춤(올리지는 않아 옛 기록이 그대로 맞음) */for(let c=1;c;){c=0;for(let l=3;l<99;l++)if(a[l+1]-a[l]<a[l]-a[l-1]){a[l]=Math.floor((a[l+1]+a[l-1])/2);c=1}}return a})();
const odd = d => d.ch.some(c => { if (!Number.isInteger(c.lv)) return false; let l = 1; while (l < 99 && (+c.xp || 0) >= NEEDXP[l + 1]) l++; return c.lv > l || c.lv >= 10 && ((+c.kills || 0) < c.lv * c.lv / 8 || (+c.play || 0) < c.lv * 6) });
/* 기록은 귀문 인물 목록 꼴일 때만 받음 */
function okRec(d) { if (!d || typeof d !== 'object' || !Array.isArray(d.ch) || d.ch.length > LIM.ch) return false; const ids = new Set(); for (const c of d.ch) { if (!c || typeof c !== 'object' || Array.isArray(c) || typeof c.id !== 'string' || !/^[\w-]{1,40}$/.test(c.id) || !Number.isFinite(c.t) || ids.has(c.id)) return false; ids.add(c.id) } return true }
/* 보낸 것 풀기: 압축을 풀면서 크기를 세어, 작게 눌러 보낸 큰 덩이도 한도에서 끊음 */
async function readBody(text) {
  if (text.length > LIM.body * 1.4) return { e: 'big' };
  let j; try { j = JSON.parse(text) } catch { return { e: 'bad' } }
  if (!j || typeof j !== 'object') return { e: 'bad' };
  if (typeof j.z !== 'string') return text.length > LIM.body ? { e: 'big' } : j;
  try {
    const r = new Blob([un64(j.z)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), L = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > LIM.body) { r.cancel().catch(() => 0); return { e: 'big' } } L.push(value) }
    const a = new Uint8Array(n); let o = 0; for (const v of L) { a.set(v, o); o += v.length } j = JSON.parse(td.decode(a)); return j && typeof j === 'object' ? j : { e: 'bad' }
  } catch { return { e: 'bad' } }
}
let dummy = null;
/* ip 는 요청을 받은 쪽이 넘김 */
async function handle(b, db, ip = '?') {
  const it = db.it || LIM.it, ses = async id => { const t = b64(rnd(32)); await db.sesNew(await sha(t), id, Date.now() + LIM.days * 864e5); return t };
  /* 시도 횟수: 같은 이름+주소 15분 8번, 주소 하나 15분 40번, 이름 하나 한 시간 60번(여러 곳에서 나눠 두드리는 것) */
  const gate = async k => { for (const [q, s, m] of [['p:' + ip, 900, 40], ['n:' + k + ':' + ip, 900, 8], ['a:' + k, 3600, 60]]) { const w = await db.hit(q, s, m); if (w > 0) return { e: 'lock', s: w } } return null };
  const who = async () => str(b.t, 80) ? await db.sesAcc(await sha(b.t), Date.now()) : null;
  const out = async (a, x = {}) => ({ ok: 1, u: a.name, adm: a.adm === true, ...x });
  switch (b.op) {
    case 'join': {
      if (!str(b.u, 16) || !NAME.test(b.u)) return { e: 'id' };
      if (!okPw(b.p, b.u)) return { e: 'pw' };
      if (!okRec(b.d) || JSON.stringify(b.d).length > LIM.rec) return { e: b.d && b.d.ch ? 'big' : 'bad' };
      if (odd(b.d)) return { e: 'odd' };
      const k = key(b.u), w = await db.hit('j:' + ip, 3600, 10); if (w > 0) return { e: 'many' };
      const c = code(), id = await db.accNew({ key: k, name: b.u.normalize('NFC'), ph: await mkHash(b.p, it), rh: await mkHash(c, it) }, b.d);
      if (id) return { ok: 1, u: b.u.normalize('NFC'), adm: false, ver: 1, code: c, t: await ses(id) };
      /* 방금 만들었는데 답만 못 받고 다시 누른 때: 비밀번호가 맞으면 이어 줌 */
      const a = await db.acc(k); if (a && Date.now() - a.made < 6e5 && !(await gate(k)) && await okHash(b.p, a.ph)) { const r = await db.rec(a.id); if (r.ver === 1) { await db.accSet(a.id, { rh: await mkHash(c, it) }); return out(a, { ver: 1, code: c, t: await ses(a.id) }) } }
      return { e: 'dup' };
    }
    case 'login': case 'reset': {
      const rs = b.op === 'reset'; if (!str(b.u, 16) || !str(rs ? b.c : b.p, 64)) return { e: 'no' };
      if (rs && !okPw(b.n, b.u)) return { e: 'pw' };
      const k = key(b.u), g = await gate(k); if (g) return g;
      const a = await db.acc(k); /* 없는 이름이어도 같은 시간이 걸리게 함 */if (!a) { await okHash(rs ? b.c : b.p, dummy || (dummy = await mkHash('x', it))); return { e: 'no' } }
      if (!await okHash(rs ? b.c.trim().toUpperCase() : b.p, rs ? a.rh : a.ph)) return { e: 'no' };
      await db.unhit('n:' + k + ':' + ip); let x = {}; if (rs) { const c = code(); await db.accSet(a.id, { ph: await mkHash(b.n, it), rh: await mkHash(c, it) }); await db.sesWipe(a.id); x = { code: c } }
      const r = await db.rec(a.id); return out(a, { ...x, t: await ses(a.id), ver: r.ver, d: r.d });
    }
  }
  const a = await who(); if (!a) return { e: 'auth' };
  switch (b.op) {
    case 'load': { const r = await db.rec(a.id); return out(a, { ver: r.ver, d: r.d }) }
    /* 받은 뒤로 다른 기기가 올렸으면(ver 다름) 덮지 않고 돌려보냄 */
    case 'save': { if (!Number.isInteger(b.ver) || !okRec(b.d)) return { e: 'bad' }; if (JSON.stringify(b.d).length > LIM.rec) return { e: 'big' }; if (odd(b.d)) return { e: 'odd' }; const w = await db.hit('s:' + a.id, 60, 20); if (w > 0) return { e: 'many' }; const v = await db.save(a.id, b.ver, b.d); return v ? out(a, { ver: v }) : { e: 'old' } }
    case 'logout': await db.sesDel(await sha(b.t)); return { ok: 1 };
    case 'pass': case 'drop': {
      const g = await gate(a.key); if (g) return g; if (!str(b.p, 64) || !await okHash(b.p, a.ph)) return { e: 'no' };
      if (b.op === 'drop') { await db.accDel(a.id); return { ok: 1 } }
      if (!okPw(b.n, a.name)) return { e: 'pw' }; await db.accSet(a.id, { ph: await mkHash(b.n, it) }); await db.sesWipe(a.id); return out(a, { t: await ses(a.id) });
    }
  }
  return { e: 'bad' };
}

// 귀문 계정 서버 (Supabase Edge Function). 표는 schema.sql, 하는 일은 core.js
// 열쇠는 Supabase 가 함수에 넣어 주는 환경값에서만 읽음. 이 파일에 적지 않기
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
