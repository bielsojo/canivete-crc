/* Verificação em duas etapas (MFA TOTP do Supabase Auth): código de 6 dígitos de um app autenticador
   (Google Authenticator, Microsoft Authenticator, Authy…). Para entrar é opcional: quem não cadastrou
   continua entrando só com a senha. Quem cadastrou precisa do código depois da senha (sessão aal2).
   Para ver a senha das contas de licença é obrigatório (a Edge Function "senha" exige aal2 e código novo). */
import { sb } from './supabase.js';
import { $, ic, esc, toast, busy, errMsg, modal, closeModal, confirmBox } from './ui.js';

// Nível da sessão: aal1 = só senha; aal2 = senha + código. "proximo" = aal2 quando há fator verificado.
export async function nivelSessao(){
  const {data, error} = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  return {atual:data.currentLevel || 'aal1', proximo:data.nextLevel || 'aal1'};
}
export async function precisaCodigo(){
  const n = await nivelSessao();
  return n.proximo === 'aal2' && n.atual !== 'aal2';
}

async function fatores(){
  const {data, error} = await sb.auth.mfa.listFactors();
  if (error) throw error;
  return (data.all || []).filter(f => f.factor_type === 'totp');
}

// Traduz os erros do Supabase Auth para mensagens claras.
export function mfaErro(e){
  const c = (e && e.code) || '', m = (e && e.message) || '';
  if (c === 'mfa_verification_failed' || /invalid totp|invalid code/i.test(m)) return 'Código inválido. Confira o código no aplicativo e se o horário do celular está automático.';
  if (c === 'mfa_challenge_expired' || /expired/i.test(m)) return 'O código expirou. Digite o código que aparece agora no aplicativo.';
  if (c === 'mfa_factor_name_conflict' || /friendly name|already exists/i.test(m)) return 'Já existe um autenticador com esse nome. Remova o antigo ou tente de novo.';
  if (c === 'too_many_enrolled_mfa_factors' || /too many/i.test(m)) return 'Limite de autenticadores atingido. Remova um antes de cadastrar outro.';
  if (c === 'insufficient_aal' || /aal2/i.test(m)) return 'Para remover um autenticador ativo, entre com o código de verificação antes.';
  if (/rate limit|too many requests/i.test(m)) return 'Muitas tentativas. Aguarde um minuto e tente de novo.';
  return errMsg(e);
}

const codigoOk = v => /^\d{6}$/.test(v);
const campoCodigo = id => `<input class="input mono" id="${id}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" style="font-size:20px;letter-spacing:6px;text-align:center">`;
function soDigitos(inp){ inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); }); }

/* ---------- login: pede o código depois da senha ---------- */
export function renderCodigoLogin({logos, onOk, onSair}){
  $('#root').innerHTML = `
  <div class="auth"><div class="auth-card">
    <div class="auth-logo">${logos}</div>
    <h1>Verificação em duas etapas</h1>
    <p class="muted">Abra o aplicativo autenticador no celular e digite o código de 6 dígitos do Canivete CRC.</p>
    <form class="form" id="mf" novalidate>
      <div class="field"><label for="mc">Código de verificação</label>${campoCodigo('mc')}</div>
      <div class="alert err hidden" id="me">${ic('alert')}<span></span></div>
      <button class="btn primary lg block" id="mb">Confirmar</button>
    </form>
    <p class="auth-foot"><a href="#" id="mout">Sair e entrar com outra conta</a></p>
  </div></div>`;
  const inp = $('#mc'); soDigitos(inp); inp.focus();
  const er = t => { const e = $('#me'); e.classList.remove('hidden'); e.querySelector('span').textContent = t; };
  $('#mout').onclick = e => { e.preventDefault(); onSair(); };
  $('#mf').addEventListener('submit', async ev => {
    ev.preventDefault();
    const code = inp.value.trim();
    if (!codigoOk(code)) return er('Digite os 6 números do código.');
    await busy($('#mb'), async () => {
      try {
        const f = (await fatores()).find(x => x.status === 'verified');
        if (!f) return onOk();   // fator removido em outro lugar: segue só com a senha
        const {error} = await sb.auth.mfa.challengeAndVerify({factorId:f.id, code});
        if (error){ inp.value = ''; inp.focus(); return er(mfaErro(error)); }
        await onOk();
      } catch(e){ er(mfaErro(e)); }
    });
  });
}

/* ---------- senha das contas: exige sessão aal2 (a Edge Function "senha" confere de novo) ---------- */
const avisarNivel = () => window.dispatchEvent(new Event('canivete:aal'));
export const erroMfa = e => !!e && (e.codigo === 'MFA_OBRIGATORIO' || /MFA_OBRIGATORIO/.test(e.message || ''));
// true = código confirmado agora, pode pedir a senha (cada visualização/cópia pede um código novo, como no login).
// Sem autenticador: explica e abre o cadastro.
export async function senhaLiberada(){
  let ativo; try { ativo = (await fatores()).find(x => x.status === 'verified'); } catch(e){ toast(mfaErro(e), 'err'); return false; }
  if (!ativo){
    const ok = await confirmBox({title:'Verificação em duas etapas obrigatória', icon:'shield', ok:'Cadastrar autenticador',
      text:'Para ver ou copiar a senha das contas, é obrigatório ativar a verificação em duas etapas (código do celular). Leva um minuto.'});
    if (ok){ closeModal(); abrirSeguranca(aoMudar); }
    return false;
  }
  return new Promise(resolve => {
    let feito = false;
    const m = modal({title:'Confirme com o código', sub:'Cada visualização ou cópia da senha pede um código novo', icon:'shield', body:`
      <div class="field"><label for="msc">Código de verificação</label>${campoCodigo('msc')}</div>
      <div class="alert err hidden" id="mse">${ic('alert')}<span></span></div>`,
      foot:`<button class="btn" id="msx">Cancelar</button><button class="btn primary" id="msok">${ic('check','sm')} Confirmar</button>`});
    const inp = $('#msc', m); soDigitos(inp); inp.focus();
    const er = t => { const e = $('#mse', m); e.classList.remove('hidden'); e.querySelector('span').textContent = t; };
    const sair = v => { if (feito) return; feito = true; resolve(v); };
    $('#msx', m).onclick = () => { closeModal(); sair(false); };
    $('.modal-h [data-close]', m)?.addEventListener('click', () => sair(false));
    const ok = () => busy($('#msok', m), async () => {
      const code = inp.value.trim();
      if (!codigoOk(code)) return er('Digite os 6 números do código.');
      try {
        const {error} = await sb.auth.mfa.challengeAndVerify({factorId:ativo.id, code});
        if (error){ inp.value = ''; inp.focus(); return er(mfaErro(error)); }
        avisarNivel(); closeModal(); sair(true);
      } catch(e){ er(mfaErro(e)); }
    });
    $('#msok', m).onclick = ok;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); ok(); } });
  });
}

/* ---------- sugestão depois do login: quem ainda não tem autenticador é convidado a cadastrar ---------- */
// Aparece a cada login com senha (não ao recarregar a página). "Pular" mostra o que fica bloqueado sem o autenticador.
export async function sugerirAutenticador(){
  let ativo; try { ativo = (await fatores()).some(x => x.status === 'verified'); } catch(e){ return; }
  if (ativo || $('#mdl')) return;   // não cobre outra janela já aberta (ex.: pendência de justificativa)
  const ok = await confirmBox({title:'Ative a verificação em duas etapas', icon:'shield', ok:'Configurar agora', no:'Pular',
    text:'Proteja sua conta com um código do celular (Google Authenticator, Microsoft Authenticator ou Authy). Leva um minuto e o canivete passa a pedir o código ao entrar.'});
  if (ok){ closeModal(); abrirSeguranca(); return; }
  await confirmBox({title:'Sem o autenticador', icon:'alert', tone:'warn', ok:'Configurar agora', no:'Entendi',
    text:'Sem a verificação em duas etapas, <b>não será possível validar as credenciais de acesso das licenças do Office</b>: você não conseguirá ver nem copiar as senhas das contas.<br><br>Você pode ativar depois pelo ícone do escudo no menu.'})
    .then(b => { closeModal(); if (b) abrirSeguranca(); });
}

/* ---------- tela "Segurança da conta": cadastrar, listar e remover autenticadores ---------- */
let aoMudar = avisarNivel;
export async function abrirSeguranca(onChange){
  aoMudar = onChange || avisarNivel;
  const m = modal({title:'Verificação em duas etapas', sub:'Código do celular depois da senha', icon:'shield', body:'<div class="skel" style="height:120px"></div>'});
  await desenharLista(m);
}
async function desenharLista(m){
  let lista, nivel;
  try { [lista, nivel] = await Promise.all([fatores(), nivelSessao()]); }
  catch(e){ $('.modal-b', m).innerHTML = `<div class="alert err">${ic('alert')}<span>${esc(mfaErro(e))}</span></div>`; return; }
  const ativos = lista.filter(f => f.status === 'verified');
  $('.modal-b', m).innerHTML = `
    <p class="small muted" style="margin:0 0 12px">Com um autenticador cadastrado, o canivete pede um código do celular toda vez que você entrar. É obrigatório para ver ou copiar a senha das contas de licença.</p>
    <div class="small" style="margin-bottom:12px">Nível desta sessão: <span class="badge ${nivel.atual === 'aal2' ? 'b-ok' : ''}">${nivel.atual}</span> <span class="muted">${nivel.atual === 'aal2' ? 'senha + código' : 'só senha'}</span></div>
    ${ativos.length ? `<div class="mini" style="margin-bottom:12px">${ativos.map(f => `
      <div class="mini-row" style="cursor:default"><span>${ic('shield','sm')} <b>${esc(f.friendly_name || 'Autenticador')}</b> <span class="small muted">desde ${new Date(f.created_at).toLocaleDateString('pt-BR')}</span></span>
        <button class="btn sm" style="color:var(--bad)" data-rm="${esc(f.id)}">${ic('trash','sm')} Remover</button></div>`).join('')}</div>`
      : `<div class="alert info" style="margin-bottom:12px">${ic('info')}<span>Nenhum autenticador cadastrado. Você entra só com a senha.</span></div>`}
    <button class="btn primary" id="mfaNovo">${ic('plus','sm')} ${ativos.length ? 'Cadastrar outro autenticador' : 'Cadastrar autenticador'}</button>`;
  $('#mfaNovo', m).onclick = () => cadastrar(m, lista);
  m.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => remover(b.dataset.rm, lista.find(f => f.id === b.dataset.rm)));
}
async function remover(id, f){
  const ok = await confirmBox({title:'Remover autenticador?', tone:'bad', icon:'alert', ok:'Remover',
    text:`O autenticador <b>${esc((f && f.friendly_name) || 'Autenticador')}</b> deixa de valer. Se for o único, o canivete volta a pedir só a senha.`});
  if (!ok){ abrirSeguranca(aoMudar); return; }
  await busy(ok, async () => {
    const {error} = await sb.auth.mfa.unenroll({factorId:id});
    if (error){ toast(mfaErro(error), 'err'); abrirSeguranca(aoMudar); return; }
    await sb.auth.refreshSession().catch(() => {});
    toast('Autenticador removido');
    aoMudar(); abrirSeguranca(aoMudar);
  });
}
async function cadastrar(m, lista){
  const body = $('.modal-b', m);
  body.innerHTML = '<div class="skel" style="height:220px"></div>';
  // cadastros que ficaram pela metade (QR gerado e não confirmado) atrapalham um novo: remove antes
  for (const f of lista.filter(x => x.status !== 'verified')) await sb.auth.mfa.unenroll({factorId:f.id}).catch(() => {});
  const nome = 'Celular ' + new Date().toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'});
  const {data, error} = await sb.auth.mfa.enroll({factorType:'totp', friendlyName:nome});
  if (error){ body.innerHTML = `<div class="alert err">${ic('alert')}<span>${esc(mfaErro(error))}</span></div>`; return; }
  const id = data.id;
  body.innerHTML = `
    <ol class="small" style="margin:0 0 12px;padding-left:18px;line-height:1.6">
      <li>Instale um aplicativo autenticador no celular (Google Authenticator, Microsoft Authenticator ou Authy).</li>
      <li>No aplicativo, adicione uma conta e leia o QR code abaixo.</li>
      <li>Digite o código de 6 dígitos que aparecer para confirmar.</li></ol>
    <div style="display:flex;justify-content:center;margin-bottom:10px"><img src="${esc(data.totp.qr_code)}" alt="QR code do autenticador" width="190" height="190" style="background:#fff;padding:8px;border-radius:8px"></div>
    <p class="small muted" style="text-align:center;margin:0 0 14px">Não consegue ler? Digite esta chave no aplicativo:<br><span class="mono" style="user-select:all;word-break:break-all">${esc(data.totp.secret)}</span></p>
    <div class="field"><label for="mfc">Código de verificação</label>${campoCodigo('mfc')}</div>
    <div class="alert err hidden" id="mfe">${ic('alert')}<span></span></div>`;
  $('.modal-f', m)?.remove();
  $('.modal', m).insertAdjacentHTML('beforeend', `<div class="modal-f"><button class="btn" id="mfx">Cancelar</button><button class="btn primary" id="mfok">${ic('check','sm')} Ativar</button></div>`);
  const inp = $('#mfc', m); soDigitos(inp); inp.focus();
  const er = t => { const e = $('#mfe', m); e.classList.remove('hidden'); e.querySelector('span').textContent = t; };
  const cancelar = async () => { closeModal(); await sb.auth.mfa.unenroll({factorId:id}).catch(() => {}); };
  $('#mfx', m).onclick = cancelar;
  $('.modal-h [data-close]', m).addEventListener('click', () => sb.auth.mfa.unenroll({factorId:id}).catch(() => {}));
  const ativar = () => busy($('#mfok', m), async () => {
    const code = inp.value.trim();
    if (!codigoOk(code)) return er('Digite os 6 números do código.');
    const {error: e2} = await sb.auth.mfa.challengeAndVerify({factorId:id, code});
    if (e2){ inp.value = ''; inp.focus(); return er(mfaErro(e2)); }
    toast('Autenticador ativado. A partir de agora o canivete pede o código ao entrar.');
    aoMudar(); abrirSeguranca(aoMudar);
  });
  $('#mfok', m).onclick = ativar;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); ativar(); } });
}
