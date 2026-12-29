// SIGA online — ponte da CCM (Cloudflare Worker + um Durable Object por escola).
// Só passa envelopes cifrados entre o computador principal da escola e os aparelhos autorizados. Não tem chave para os abrir e não guarda dados da escola.
import { DurableObject } from 'cloudflare:workers';
const J = (o, s = 200) => new Response(JSON.stringify(o), {status: s, headers: {'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization,content-type'}});
const enc = new TextEncoder(), b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), sha = async t => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const MAX = 40 * 1048576, PEDACO = 900000;
// autorização assinada pela CCM: {s: sala, p: sha256(segredo do computador), n: instituição, a: válida até}
async function autorizacao(t, env) {
  try { const [d, s] = String(t).split('.'), k = await crypto.subtle.importKey('raw', b64(env.CCM_PUBLICA), {name: 'Ed25519'}, false, ['verify']);
    if (!await crypto.subtle.verify('Ed25519', k, b64(s), enc.encode('SIGA-ONLINE|' + d))) return null; const o = JSON.parse(new TextDecoder().decode(b64(d))); return /^[a-f0-9]{32}$/.test(o.s) && o.p && o.a ? o : null; } catch (e) { return null; }
}
export default {
  async fetch(r, env) {
    const u = new URL(r.url), m = /^\/v1\/sala\/([a-f0-9]{32})\/(pc|c|av)$/.exec(u.pathname);
    if (r.method === 'OPTIONS') return J({});
    if (u.pathname === '/v1/estado') return J({ok: true, siga: 'ponte', v: 1});
    if (u.pathname === '/v1/convite' && r.method === 'POST') { // convite cifrado, de uso único, válido 10 minutos (o código que o abre nunca passa por aqui)
      const ip = r.headers.get('cf-connecting-ip') || '0', q = env.SALAS.get(env.SALAS.idFromName('ip|' + await sha(ip))); if (!await q.conta(20, 600000)) return J({erro: 'espere alguns minutos'}, 429);
      let l = ''; try { l = String((await r.json()).l || ''); } catch (e) {} if (!/^[A-Z2-9]{5}$/.test(l)) return J({erro: 'código'}, 400);
      const c = await env.SALAS.get(env.SALAS.idFromName('convite|' + l)).levantar(); return c ? J({c}) : J({erro: 'código'}, 404); }
    if (!m) return J({erro: 'rota'}, 404);
    const sala = env.SALAS.get(env.SALAS.idFromName(m[1]));
    if (m[2] === 'pc') {
      if (r.headers.get('upgrade') !== 'websocket') return J({erro: 'ligação'}, 426);
      const a = await autorizacao(r.headers.get('x-siga-aut'), env); if (!a || a.s !== m[1]) return J({erro: 'sem autorização da CCM'}, 403);
      if (Date.now() > Date.parse(a.a + 'T23:59:59Z')) return J({erro: 'serviço terminado'}, 402);
      if (await sha(r.headers.get('x-siga-pc') || '') !== a.p) return J({erro: 'computador'}, 401);
      const h = new Headers(r.headers); h.set('x-ate', a.a); return sala.fetch(new Request(r.url, {method: r.method, headers: h}));
    }
    if (m[2] === 'av') return r.headers.get('upgrade') === 'websocket' ? sala.fetch(r) : J({erro: 'ligação'}, 426);
    if (r.method !== 'POST') return J({erro: 'método'}, 405);
    if (+(r.headers.get('content-length') || 0) > MAX) return J({erro: 'grande'}, 413);
    return sala.fetch(r);
  }
};
export class Sala extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.espera = new Map(); this.falhas = []; ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  async conta(max, janela) { const n = Date.now(); this.c = (this.c || []).filter(t => n - t < janela); this.c.push(n); return this.c.length <= max; }
  async guardar(c) { await this.ctx.storage.put('cv', {c, ate: Date.now() + 600000}); await this.ctx.storage.setAlarm(Date.now() + 600000); }
  async levantar() { const v = await this.ctx.storage.get('cv'); await this.ctx.storage.delete('cv'); return v && v.ate > Date.now() ? v.c : null; }
  async alarm() { await this.ctx.storage.deleteAll(); }
  async fetch(r) {
    if (new URL(r.url).pathname.endsWith('/av')) { // aviso «há novidades»: só um sinal, sem dados
      const h = await sha((r.headers.get('sec-websocket-protocol') || '').split(',').map(x => x.trim()).filter(x => x.startsWith('t.'))[0]?.slice(2) || ''), ap = await this.ctx.storage.get('aparelhos') || [];
      if (!ap.includes(h)) return J({erro: 'aparelho não autorizado'}, 401); if (this.ctx.getWebSockets('av').length > 600) return J({erro: 'cheio'}, 503);
      const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b, ['av']); b.serializeAttachment({h}); return new Response(null, {status: 101, webSocket: a, headers: {'sec-websocket-protocol': 'siga'}});
    }
    if (new URL(r.url).pathname.endsWith('/pc')) {
      for (const w of this.ctx.getWebSockets('pc')) try { w.close(4000, 'outra ligação'); } catch (e) {}
      await this.ctx.storage.put('ate', r.headers.get('x-ate'));
      const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b, ['pc']); return new Response(null, {status: 101, webSocket: a});
    }
    const agora = Date.now(); this.falhas = this.falhas.filter(t => agora - t < 60000); if (this.falhas.length > 40) return J({erro: 'espere um minuto'}, 429);
    const tk = (r.headers.get('authorization') || '').replace(/^Bearer /, ''), ap = await this.ctx.storage.get('aparelhos') || [];
    if (!tk || !ap.includes(await sha(tk))) { this.falhas.push(agora); return J({erro: 'aparelho não autorizado'}, 401); }
    if (agora > Date.parse((await this.ctx.storage.get('ate')) + 'T23:59:59Z')) return J({erro: 'serviço terminado'}, 402);
    const w = this.ctx.getWebSockets('pc').find(x => x.readyState === 1); if (!w) return J({erro: 'desligado'}, 503);
    const t = await r.text(); if (t.length > MAX) return J({erro: 'grande'}, 413);
    const id = crypto.randomUUID(), res = new Promise(ok => { const x = {ok, p: [], z: 0, t: setTimeout(() => { this.espera.delete(id); ok(null); }, 55000)}; this.espera.set(id, x); });
    const n = Math.max(1, Math.ceil(t.length / PEDACO)); for (let i = 0; i < n; i++) w.send(id + '|' + i + '|' + n + '|' + t.slice(i * PEDACO, (i + 1) * PEDACO));
    const c = await res; return c == null ? J({erro: 'desligado'}, 504) : new Response(c, {headers: {'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*'}});
  }
  async webSocketMessage(w, m) {
    if (typeof m !== 'string' || !this.ctx.getTags(w).includes('pc')) return;
    if (m === 'novo') { for (const x of this.ctx.getWebSockets('av')) try { x.send('novo'); } catch (e) {} return; }
    if (m.startsWith('convite|')) { const p = m.split('|'); if (/^[A-Z2-9]{5}$/.test(p[1]) && p[2].length < 4000) await this.env.SALAS.get(this.env.SALAS.idFromName('convite|' + p[1])).guardar(p[2]); w.send('ok|convite'); return; }
    if (m.startsWith('aparelhos|')) { const l = JSON.parse(m.slice(10)); const v = l.filter(x => /^[a-f0-9]{64}$/.test(x)).slice(0, 500); await this.ctx.storage.put('aparelhos', v); for (const x of this.ctx.getWebSockets('av')) if (!v.includes(x.deserializeAttachment()?.h)) try { x.close(4001, 'retirado'); } catch (e) {} w.send('ok|aparelhos'); return; }
    const [id, i, n] = m.split('|', 3), x = this.espera.get(id); if (!x) return; const c = m.slice(id.length + i.length + n.length + 3); x.p[+i] = c; x.z += c.length;
    if (x.z > MAX) { clearTimeout(x.t); this.espera.delete(id); x.ok(null); return; }
    if (x.p.filter(y => y !== undefined).length === +n) { clearTimeout(x.t); this.espera.delete(id); x.ok(x.p.join('')); }
  }
  async webSocketClose(w, c) { const pc = this.ctx.getTags(w).includes('pc'); try { w.close(c === 1006 ? 1000 : c); } catch (e) {} if (!pc) return; for (const x of this.espera.values()) { clearTimeout(x.t); x.ok(null); } this.espera.clear(); }
}
