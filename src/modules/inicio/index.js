/* Página inicial: primeiro o que precisa de ação (dados reais do banco e dos arquivos carregados),
   depois a situação de cada módulo. Cada linha leva à tela onde a ação é feita. */
import { NAV, podeVer } from '../registry.js';
import { ic, esc, nf } from '../../core/ui.js';
import { listaPendencias } from '../../core/pendencias.js';

let alive = false;
const code = p => (NAV.find(n => n.path === p) || {}).code || '';
const plural = (n, um, varios) => `${nf(n)} ${n === 1 ? um : varios}`;

// Contagem sem trazer linhas (head:true); devolve null se a tabela não existir ou não tiver permissão.
async function contar(sb, tabela, filtro){
  try {
    const {count, error} = await filtro(sb.from(tabela).select('id', {count:'exact', head:true}));
    return error ? null : count;
  } catch(e){ return null; }
}

function linha(a){
  return `<a class="act-r ${a.hot ? 'hot' : ''}" href="#/${a.path}">
    <span class="k">${code(a.path)}</span>
    <span><b>${a.t}</b><span class="s">${a.s}</span></span>
    <span class="q">${nf(a.n)}<small>${a.u}</small></span>
    <span class="go">${ic('arrow','sm')}</span></a>`;
}

export default {
  async mount(el, ctx){
    alive = true;
    const me = ctx.me, adm = ctx.isAdmin();
    const ver = p => { const n = NAV.find(x => x.path === p); return !!n && podeVer(me, n); };
    const hi = new Date().getHours(), hello = hi < 12 ? 'Bom dia' : hi < 18 ? 'Boa tarde' : 'Boa noite';
    const mods = NAV.filter(n => n.path !== 'inicio' && podeVer(me, n));
    el.innerHTML = `
      <div class="home-id"><div><h2>${hello}, ${esc(me.nome.split(' ')[0])}</h2>
        <p id="hsum">${mods.length ? 'Conferindo o que precisa da sua atenção…' : 'Você ainda não tem nenhuma ferramenta liberada. Peça ao administrador.'}</p></div>
        ${ctx.canEdit() && ctx.pode('licencas') ? `<a class="btn primary" href="#/licencas/ativar">${ic('plus','sm')} Nova ativação de Office</a>` : ''}</div>
      ${mods.length ? `<div class="home">
        <section><h3 class="hsec-t"><span>Precisa de ação</span><span class="c" id="hcount"></span></h3>
          <div class="act" id="hact"><div class="act-r"><span class="skel" style="width:46px;height:18px"></span><span class="skel" style="height:30px"></span><span></span><span></span></div>
            <div class="act-r"><span class="skel" style="width:46px;height:18px"></span><span class="skel" style="height:30px"></span><span></span><span></span></div></div></section>
        <section><h3 class="hsec-t"><span>Situação</span><span class="c">agora</span></h3><div class="sit" id="hsit"></div></section>
      </div>` : ''}`;
    if (!mods.length) return;

    const acts = [], sit = [];
    const tarefas = [];

    // Licenças Office: vagas por status, pendências de justificativa, alertas e aprovações (admin)
    if (ver('licencas/painel')) tarefas.push((async () => {
      const [u, f, r] = await Promise.all(['ativo', 'disponivel', 'reservado'].map(st => contar(ctx.sb, 'vagas', q => q.eq('status', st))));
      if (u !== null && f !== null){
        const t = u + f + (r || 0);
        sit.push({ord:1, html:`<a class="sit-g" href="#/licencas/painel"><div class="sit-h"><span>Licenças Office · vagas</span><span class="k">${code('licencas/painel')}</span></div>
          <div class="sit-n"><span><b>${nf(u)}</b>em uso</span><span class="ok"><b>${nf(f)}</b>livres</span>${r ? `<span><b>${nf(r)}</b>reservadas</span>` : ''}<span><b>${nf(t)}</b>total</span></div>
          ${t ? `<div class="stack"><i style="width:${u/t*100}%;background:var(--text)"></i><i style="width:${(r||0)/t*100}%;background:var(--res)"></i><i style="width:${f/t*100}%;background:var(--ok-cell)"></i></div>` : ''}</a>`});
        if (t && f <= 5 && ver('licencas/contas')) acts.push({path:'licencas/contas', hot:f === 0, n:f, u:f === 1 ? 'vaga' : 'vagas',
          t:f === 0 ? 'Sem vagas livres de Office' : 'Poucas vagas livres de Office', s:'Crie uma conta nova ou recicle licenças de máquinas devolvidas'});
      }
      const pend = listaPendencias();
      if (pend.length) acts.push({path:'licencas/contas', hot:true, n:pend.length, u:pend.length === 1 ? 'conta' : 'contas',
        t:'Senha usada sem ativação registrada', s:'Registre a ativação ou justifique: ' + esc(pend.map(p => p.email).slice(0, 2).join(', ')) + (pend.length > 2 ? '…' : '')});
      if (adm){
        const [as, ase, sol] = await Promise.all([
          contar(ctx.sb, 'alertas_senha', q => q.is('lido_em', null)),
          contar(ctx.sb, 'alertas_serial', q => q.is('lido_em', null)),
          contar(ctx.sb, 'solicitacoes_edicao', q => q.eq('status', 'pendente'))]);
        if (sol) acts.push({path:'licencas/alertas', hot:true, n:sol, u:sol === 1 ? 'pedido' : 'pedidos', t:'Alterações aguardando sua aprovação', s:'Edições de ativação feitas depois de 24 h'});
        if (ase) acts.push({path:'licencas/alertas', hot:false, n:ase, u:ase === 1 ? 'alerta' : 'alertas', t:'Serial duplicado em ativações', s:'O mesmo serial foi ativado em mais de uma vaga'});
        if (as) acts.push({path:'licencas/alertas', hot:false, n:as, u:as === 1 ? 'alerta' : 'alertas', t:'Senhas usadas sem ativação', s:'Justificativas registradas pela equipe para revisar'});
      } else {
        const sol = await contar(ctx.sb, 'solicitacoes_edicao', q => q.eq('solicitante_id', me.id).eq('status', 'pendente'));
        if (sol) acts.push({path:'licencas/painel', hot:false, n:sol, u:sol === 1 ? 'pedido' : 'pedidos', t:'Suas alterações aguardando aprovação', s:'O administrador ainda não decidiu'});
      }
    })());

    // Backlog: lido do CSV carregado neste navegador
    if (ver('backlog')) tarefas.push(import('../backlog/index.js').then(m => m.backlogResumo()).then(r => {
      if (!r){ sit.push({ord:2, html:`<a class="sit-g" href="#/backlog"><div class="sit-h"><span>Backlog de chamados</span><span class="k">${code('backlog')}</span></div><div class="sit-x">Nenhum CSV do GLPI carregado neste navegador.</div></a>`}); return; }
      sit.push({ord:2, html:`<a class="sit-g" href="#/backlog"><div class="sit-h"><span>Backlog de chamados</span><span class="k">${code('backlog')}</span></div>
        <div class="sit-n"><span><b>${nf(r.ativos)}</b>ativos</span><span class="${r.criticos ? 'bad' : ''}"><b>${nf(r.criticos)}</b>críticos</span><span><b>${nf(r.total)}</b>no arquivo</span></div></a>`});
      if (r.criticos) acts.push({path:'backlog', hot:true, n:r.criticos, u:r.criticos === 1 ? 'chamado' : 'chamados', t:'Chamados críticos no backlog', s:'Abertos há 20 dias úteis ou mais'});
    }).catch(() => {}));

    // Equipamentos: base publicada
    if (ver('equipamentos')) tarefas.push(import('../equipamentos/index.js').then(m => m.equipResumo()).then(r => {
      sit.push({ord:3, html:`<a class="sit-g" href="#/equipamentos"><div class="sit-h"><span>Equipamentos</span><span class="k">${code('equipamentos')}</span></div>
        ${r ? `<div class="sit-n"><span><b>${nf(r.total)}</b>na base</span></div>` : '<div class="sit-x">Nenhuma planilha carregada.</div>'}</a>`});
    }).catch(() => {}));

    await Promise.all(tarefas);
    if (!alive) return;
    const docs = ['laudos', 'formularios'].filter(ver);
    if (docs.length) sit.push({ord:4, html:`<div class="sit-g"><div class="sit-h"><span>Documentos</span><span class="k">${docs.map(code).join(' · ')}</span></div>
      <div class="sit-x">${docs.map(p => `<a href="#/${p}">${NAV.find(n => n.path === p).title}</a>`).join(' · ')}</div></div>`});

    const ord = a => a.hot ? 0 : 1;
    acts.sort((a, b) => ord(a) - ord(b));
    const A = document.getElementById('hact'), Sx = document.getElementById('hsit');
    if (A) A.innerHTML = acts.length ? acts.map(linha).join('')
      : `<div class="act-empty">${ic('check')}<div><b>Nada pendente agora</b><span>Quando surgir um alerta, aprovação, chamado crítico ou falta de vagas, aparece aqui com o atalho para resolver.</span></div></div>`;
    const c = document.getElementById('hcount'); if (c) c.textContent = acts.length ? String(acts.length) : '';
    const h = document.getElementById('hsum');
    if (h) h.innerHTML = acts.length ? `<span class="n">${plural(acts.length, 'item pede', 'itens pedem')}</span> sua ação. Use <kbd>Ctrl</kbd> <kbd>K</kbd> para buscar serial, conta ou máquina.`
      : 'Tudo em dia. Use <kbd>Ctrl</kbd> <kbd>K</kbd> para buscar serial, conta ou máquina.';
    if (Sx) Sx.innerHTML = sit.sort((a, b) => a.ord - b.ord).map(x => x.html).join('') || '<div class="sit-g"><div class="sit-x">Sem dados para mostrar.</div></div>';
  },
  unmount(){ alive = false; }
};
