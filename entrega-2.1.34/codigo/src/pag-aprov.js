// SIGA 2.1.30: um só canal e «Lançar e aprovar pagamentos»
function sigaPodePag(avisar){ let ok = true; try { ok = !parent.sigaPagPodeLancar || parent.sigaPagPodeLancar(); } catch (e) {} if (!ok && avisar) alert('Só quem tem a autorização «Lançar e aprovar pagamentos» pode alterar ou apagar pagamentos.\n\nO administrador dá esta autorização em Sistema › Utilizadores.'); return ok; }
function sigaQuemPag(){ try { return parent.sigaPagQuem ? parent.sigaPagQuem() : {id: '', nome: ''}; } catch (e) { return {id: '', nome: ''}; } }
function sigaGuardarNovos(r, novos, origem){
  try { if (parent.sigaPagGuardarNovos) return parent.sigaPagGuardarNovos(state, r, novos, origem); } catch (e) {}
  r.payments = r.payments || {}; novos.forEach(n => { (r.payments[n.mes] = r.payments[n.mes] || []).push(n.e); }); return false;
}
function sigaPendLista(){ return Array.isArray(state.porAprovar) ? state.porAprovar : []; }
function sigaPendResumo(p){ return p.itens.map(n => n.e.type + ' de ' + MONTH_NAMES[n.mes - 1] + ': ' + Number(n.e.value).toLocaleString() + ' MT').join(' · '); }
function sigaPendMeio(p){ const e = (p.itens[0] || {}).e || {}; return (e.meio || e.metodo || 'Numerário') + (e.ref ? ' · ref ' + e.ref : ''); }
function sigaPendData(iso){ try { const d = new Date(iso); return d.toLocaleDateString('pt-PT') + ' ' + d.toLocaleTimeString('pt-PT', {hour: '2-digit', minute: '2-digit'}); } catch (e) { return ''; } }
function sigaPendHtml(r, mes){
  const l = sigaPendLista().filter(p => String(p.rid) === String(r.id) && p.itens.some(n => String(n.mes) === String(mes))); if (!l.length) return '';
  const pode = sigaPodePag();
  return l.map(p => `<div class="entry-row" style="flex-wrap:wrap;background:#FFFBEB;border:1px dashed #F59E0B">
    <span class="entry-type-badge" style="background:#FEF3C7;color:#92400E;">⏳ Por aprovar</span>
    <span style="flex:1;font-size:13px;font-weight:600;">${sigaEsc(sigaPendResumo(p))}</span>
    <span style="font-size:12px;color:#6B7280;">${sigaEsc(sigaPendMeio(p))} · lançado por ${sigaEsc((p.lancou || {}).nome || '—')}</span>
    ${pode ? `<button style="padding:4px 10px;border-radius:6px;border:none;background:#DEF7EC;color:#03543F;cursor:pointer;font-size:12px;font-weight:700" onclick="sigaAprovar('${p.id}', true)">✔ Aprovar</button><button style="padding:4px 10px;border-radius:6px;border:none;background:#FDE8E8;color:#9B1C1C;cursor:pointer;font-size:12px;font-weight:700" onclick="sigaAprovar('${p.id}', false)">✕ Recusar</button>` : ''}
  </div>`).join('');
}
function sigaAprovar(id, sim){
  if (!sigaPodePag()) { alert('Só quem tem a autorização «Lançar e aprovar pagamentos» pode aprovar ou recusar.'); return; }
  const L = sigaPendLista(), i = L.findIndex(x => x.id === id); if (i < 0) return;
  const p = L[i], r = state.records.find(x => String(x.id) === String(p.rid)), q = sigaQuemPag();
  if (sim) {
    if (!r) { alert('Este aluno já não existe na lista. Só pode recusar o pagamento.'); return; }
    if (!confirm('Aprovar o pagamento de ' + (r.name || p.aluno) + '?\n\n' + p.itens.map(n => '• ' + n.e.type + ' de ' + MONTH_NAMES[n.mes - 1] + ': ' + Number(n.e.value).toLocaleString() + ' MT').join('\n') + '\n\n' + sigaPendMeio(p) + '\nLançado por ' + ((p.lancou || {}).nome || '—') + ' em ' + sigaPendData(p.em) + '.')) return;
    r.payments = r.payments || {};
    p.itens.forEach(n => { (r.payments[n.mes] = r.payments[n.mes] || []).push(Object.assign({}, n.e, {lancou: (p.lancou || {}).nome || '', aprovou: q.nome || ''})); });
  } else {
    const mot = prompt('Recusar o pagamento de ' + (p.aluno || '') + '?\n' + sigaPendResumo(p) + '\n\nEscreva o motivo (pode ficar em branco):', ''); if (mot === null) return; p.motivo = mot;
  }
  L.splice(i, 1);
  state.registoAprov = Array.isArray(state.registoAprov) ? state.registoAprov : [];
  state.registoAprov.unshift(Object.assign({}, p, {decisao: sim ? 'aprovado' : 'recusado', por: q, quando: new Date().toISOString()}));
  if (state.registoAprov.length > 1000) state.registoAprov.length = 1000;
  saveState(); try { renderMonthEntries(); } catch (e) {} try { renderTable(); } catch (e) {} sigaPendPilula(); sigaPendDesenhar();
  showToast(sim ? '✔ Pagamento aprovado' : 'Pagamento recusado');
}
function sigaPendPilula(){
  let b = document.getElementById('sigaPendPill'); const n = sigaPendLista().length;
  if (!n) { if (b) b.style.display = 'none'; return; }
  if (!b) { b = document.createElement('button'); b.id = 'sigaPendPill'; b.type = 'button'; b.onclick = sigaPendAbrir; b.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:9000;padding:10px 16px;border-radius:24px;border:2px solid #F59E0B;background:#FFFBEB;color:#92400E;font-weight:800;font-size:13.5px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25)'; document.body.appendChild(b); }
  b.style.display = ''; b.textContent = '⏳ ' + n + (n === 1 ? ' pagamento por aprovar' : ' pagamentos por aprovar');
}
function sigaPendAbrir(){
  let m = document.getElementById('sigaPendModal');
  if (!m) { m = document.createElement('div'); m.id = 'sigaPendModal'; m.style.cssText = 'position:fixed;inset:0;z-index:9500;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:14px'; m.onclick = e => { if (e.target === m) m.remove(); }; document.body.appendChild(m); }
  sigaPendDesenhar();
}
function sigaPendDesenhar(){
  const m = document.getElementById('sigaPendModal'); if (!m) return;
  const L = sigaPendLista(), pode = sigaPodePag(), H = (state.registoAprov || []).slice(0, 15);
  m.innerHTML = `<div style="background:#fff;color:#1F2937;border-radius:14px;max-width:760px;width:100%;max-height:86vh;overflow:auto;padding:18px 20px;box-shadow:0 20px 50px rgba(0,0,0,.35)">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><h3 style="margin:0;font-size:18px">⏳ Pagamentos por aprovar (${L.length})</h3><button type="button" onclick="document.getElementById('sigaPendModal').remove()" style="border:none;background:#F3F4F6;border-radius:8px;padding:6px 12px;cursor:pointer;font-weight:700">Fechar</button></div>
    <p style="font-size:12.5px;color:#6B7280;margin:6px 0 12px">${pode ? 'Confirme cada pagamento com o dinheiro ou o comprovativo. Só depois de aprovado conta na grelha, nas Cobranças e nas Finanças, e pode passar o recibo.' : 'Estes pagamentos esperam pela aprovação de quem tem a autorização «Lançar e aprovar pagamentos».'}</p>
    ${L.length ? L.map(p => `<div style="border:1px solid #FCD34D;background:#FFFBEB;border-radius:10px;padding:10px 12px;margin-bottom:8px">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${sigaEsc(p.aluno || '')}</b><span style="font-size:12px;color:#6B7280">${sigaEsc(p.origem || '')} · lançado por ${sigaEsc((p.lancou || {}).nome || '—')} · ${sigaPendData(p.em)}</span></div>
      <div style="font-size:13px;margin:4px 0">${sigaEsc(sigaPendResumo(p))} · <span style="color:#6B7280">${sigaEsc(sigaPendMeio(p))}</span></div>
      ${pode ? `<div style="display:flex;gap:8px;margin-top:6px"><button type="button" onclick="sigaAprovar('${p.id}', true)" style="padding:6px 14px;border-radius:8px;border:none;background:#0E9F6E;color:#fff;font-weight:700;cursor:pointer">✔ Aprovar</button><button type="button" onclick="sigaAprovar('${p.id}', false)" style="padding:6px 14px;border-radius:8px;border:1px solid #F98080;background:#fff;color:#9B1C1C;font-weight:700;cursor:pointer">✕ Recusar</button></div>` : ''}
    </div>`).join('') : '<div style="padding:14px;text-align:center;color:#6B7280">Não há pagamentos por aprovar.</div>'}
    ${H.length ? `<h4 style="margin:16px 0 6px;font-size:14px">Últimas decisões</h4><table style="width:100%;border-collapse:collapse;font-size:12.5px">${H.map(h => `<tr style="border-top:1px solid #E5E7EB"><td style="padding:5px 4px">${sigaPendData(h.quando)}</td><td style="padding:5px 4px">${sigaEsc(h.aluno || '')}</td><td style="padding:5px 4px">${sigaEsc(sigaPendResumo(h))}</td><td style="padding:5px 4px;font-weight:700;color:${h.decisao === 'aprovado' ? '#03543F' : '#9B1C1C'}">${h.decisao === 'aprovado' ? '✔ aprovado' : '✕ recusado'}</td><td style="padding:5px 4px;color:#6B7280">lançou ${sigaEsc((h.lancou || {}).nome || '—')} · ${h.decisao === 'aprovado' ? 'aprovou' : 'recusou'} ${sigaEsc((h.por || {}).nome || '—')}${h.motivo ? ' · ' + sigaEsc(h.motivo) : ''}</td></tr>`).join('')}</table>` : ''}
  </div>`;
}
