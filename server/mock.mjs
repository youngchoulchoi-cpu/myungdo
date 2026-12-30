/* 시험용: 기억 속에만 두는 계정 서버. node server/mock.mjs 포트  (127.0.0.1 에서만 들음. 실제 서버와 같은 core.js 를 씀)
   /ctl?mode=down|slow|err|lost|ok 로 끊김·느림·서버 오류·답만 잃음 흉내, /ctl?adm=이름 관리자로, /ctl?dump=1 들여다보기 */
import http from 'node:http'; import { handle, readBody } from './core.js';
const A = new Map(), R = new Map(), S = new Map(), H = new Map(), B = []; let N = 0, mode = 'ok';
const cp = v => v === undefined ? v : JSON.parse(JSON.stringify(v)), by = id => [...A.values()].find(a => a.id === id);
const db = { it: 20000, acc: async k => cp(A.get(k)), accNew: async (a, d) => { if (A.has(a.key)) return null; const id = ++N; A.set(a.key, { id, adm: false, made: Date.now(), ...a }); R.set(id, { ver: 1, d: cp(d) }); return id }, accSet: async (id, v) => { Object.assign(by(id), v) }, accDel: async id => { A.delete(by(id).key); R.delete(id); for (const [h, s] of S) if (s.id === id) S.delete(h) },
  rec: async id => cp(R.get(id)), save: async (id, ver, d) => { const r = R.get(id); if (!r || r.ver !== ver) return 0; B.push(cp(r)); r.ver++; r.d = cp(d); return r.ver },
  sesNew: async (h, id, exp) => { S.set(h, { id, exp }) }, sesAcc: async (h, now) => { const s = S.get(h); return s && s.exp > now ? cp(by(s.id)) : null }, sesDel: async h => { S.delete(h) }, sesWipe: async id => { for (const [h, s] of S) if (s.id === id) S.delete(h) },
  hit: async (k, s, m) => { const t = Date.now(), r = H.get(k); if (!r || r.till < t) { H.set(k, { n: 1, till: t + s * 1e3 }); return 0 } return ++r.n > m ? Math.ceil((r.till - t) / 1e3) : 0 }, unhit: async k => { H.delete(k) } };
http.createServer(async (q, r) => {
  const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'content-type': 'application/json' }, u = new URL(q.url, 'http://x'), say = v => { r.writeHead(200, h); r.end(JSON.stringify(v)) };
  if (u.pathname === '/ctl') { const g = k => u.searchParams.get(k); if (g('mode')) mode = g('mode'); if (g('adm')) A.get(g('adm')).adm = true; if (g('unlock')) H.clear(); if (g('wipe')) S.clear(); if (g('break')) R.get(A.get(g('break')).id).d.ch.push({ id: 'bad1', t: 5, n: 7 }); return say({ mode, acc: g('dump') ? [...A.values()] : A.size, rec: [...R].map(([i, v]) => [i, v.ver, (v.d.ch || []).map(c => [c.id, c.n, c.lv, c.t])]), ses: S.size, bak: B.length }) }
  if (q.method === 'OPTIONS') return say({}); let b = ''; for await (const c of q) b += c;
  if (mode === 'down') return q.socket.destroy(); if (mode === 'err') { r.writeHead(500, h); return r.end('<html>oops') } if (mode === 'slow') await new Promise(z => setTimeout(z, 2500));
  try { const j = await readBody(b), v = j.e ? j : await handle(j, db, '127.0.0.1'); if (mode === 'lost') { mode = 'ok'; return q.socket.destroy() } say(v) } catch (e) { console.error(e); say({ e: 'srv' }) }
}).listen(+process.argv[2], '127.0.0.1');
