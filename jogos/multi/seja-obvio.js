// Multiplayer do Seja Óbvio: usa as telas de jogo.js e troca a passagem do celular por uma sala.
// O celular do dono da sala conduz a partida; os outros copiam o que ele mostra.
if (Sala.pronta) {
  const JOGO = 'seja-obvio', nat = { capa, passa, junta, comecar, quem, revela, placar, fim }, sairNat = $('#sair').onclick, guardaNat = mem.set;
  let M = null;                      // M = estou numa sala: { E: o jogo, vista, resp: bloco que estou escrevendo }
  const casa = (() => { try { return parent !== window ? parent.IMPRO : null } catch { return null } })();
  const endereco = c => (casa ? parent.location.href.split('#')[0] : 'https://fouyerluke.github.io/impro-games/') + '#' + JOGO + (c ? '-' + c : '');
  const marca = c => { try { casa.sala = c || ''; parent.history.replaceState(null, '', endereco(c)) } catch {} };
  const est = document.createElement('style');
  est.textContent = `.cod{font:400 clamp(72px,24vw,120px)/1 "Lilita One",sans-serif;letter-spacing:.06em;text-align:center;margin:6px 0 14px}.av{font-weight:700;min-height:1.4em;margin-top:10px}.ou{font-weight:700;margin:26px 0 8px}
#cd{text-transform:uppercase;letter-spacing:.12em}.fora{opacity:.35}.vz{text-align:center;font-weight:700;font-size:18px;padding:10px 0}.pe .vz{max-width:560px;margin:0 auto}.gente .falta svg{opacity:.35}
#rede{position:fixed;z-index:60;left:0;right:0;top:0;background:#262020;color:#fff;text-align:center;font-weight:700;padding:14px 16px}#rede[hidden]{display:none}.gr.so>button{cursor:default}`;
  document.head.append(est);
  const rede = document.createElement('div'); rede.id = 'rede'; rede.hidden = true; rede.setAttribute('role', 'status'); rede.textContent = 'Sem conexão. Tentando voltar…'; document.body.append(rede);

  /* ---------- entrar ---------- */
  capa = () => {
    nat.capa(); const b = $('.breve'); if (!b) return;
    const n = document.createElement('button'); n.className = 'b'; n.id = 'multi'; n.textContent = 'Multiplayer'; b.replaceWith(n); n.onclick = () => { som.ok(); porta() };
  };
  function porta(c = '') {
    tela(`<main class="s"><h2>${c ? `Entrar na sala ${esc(c)}` : 'Cada um no seu celular'}</h2>
<p class="ou" style="margin-top:18px">Seu nome</p><form class="add" style="margin:0" id="f1"><input id="nm" maxlength="14" aria-label="Seu nome" autocomplete="off" autocapitalize="words" value="${esc(mem.get('eu', ''))}"></form>
${c ? '' : `<button class="b" id="cria" style="margin-top:16px">Criar uma sala</button><p class="ou">Já tem um código?</p><form class="add" style="margin:0" id="f2"><input id="cd" maxlength="4" aria-label="Código da sala" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="b">Entrar</button></form>`}
<p class="av" id="av" role="status"></p><div class="fim">${c ? '<button class="b" id="entra">Entrar</button>' : ''}</div></main>`);
    const av = t => { const e = $('#av'); if (e) e.textContent = t };
    let indo = false;
    const vai = async f => {
      const n = $('#nm').value.trim().replace(/\s+/g, ' '); if (indo) return;
      if (!n) { av('Escreva o seu nome.'); return $('#nm').focus() }
      indo = true; mem.set('eu', n); av('Conectando…'); som.ok();
      const T = {}; M = { T, E: null, vista: '', resp: '' }; const meu = () => M?.T == T;
      try { const s = await f(n); if (!meu()) return Sala.sai(true); marca(s); document.activeElement?.blur(); chegou() }
      catch (e) { if (meu()) { M = null; av(e.nosso ? e.message : 'Não deu para entrar. Tente de novo.') } }
      indo = false;
    };
    Sala.ouve(() => M && Sala.cod && chegou(), ok => rede.hidden = ok);
    const entrar = c => vai(n => Sala.entra(JOGO, c, n, MAX));
    $('#f1').onsubmit = e => { e.preventDefault(); c ? entrar(c) : $('#nm').blur() };
    if (c) $('#entra').onclick = () => entrar(c);
    else {
      $('#cria').onclick = () => vai(n => Sala.cria(JOGO, n));
      $('#f2').onsubmit = e => { e.preventDefault(); const k = $('#cd').value.trim().toUpperCase(); /^[A-Z]{4}$/.test(k) ? entrar(k) : av('O código tem quatro letras.') };
    }
  }
  $('#sair').onclick = () => {
    if (!M) { marca(''); return S ? sairNat() : capa() }
    const E = M.E; M = null; S = null; Sala.sai(!E || E.fase == 'lobby'); rede.hidden = true; marca(''); capa();
  };

  /* ---------- o jogo na sala ---------- */
  const E0 = (e, x) => { const y = { ...e, ...x }; return { n: y.n, fase: y.fase, bloco: y.bloco, r: y.r, pedidos: y.pedidos, quem: y.quem, grupos: y.grupos } };
  const manda = x => { M.E = E0(M.E, x); Sala.est(M.E) };
  const nomeDe = id => Sala.dados.gente?.[id]?.n || '?';
  const eu = () => M.E.quem.indexOf(Sala.uid), chaveBloco = () => M.E.n + '.' + M.E.bloco;
  function monta() {                 // a partida no formato de jogo.js
    const E = M.E, R = Sala.dados.resp?.[E.n];
    S = { nomes: E.quem.map(nomeDe), pedidos: E.pedidos, resp: E.pedidos.map((_, q) => E.quem.map(u => R?.[q]?.[u] ?? null)), grupos: E.grupos.map(g => g && g.map(x => [...x])), bloco: E.bloco, vez: 0, r: E.r, tela: E.fase };
  }
  const acabou = id => doBloco().every(q => Sala.dados.resp?.[M.E.n]?.[q]?.[id] != null);
  function chegou() {
    const d = Sala.dados; let E = null; try { E = JSON.parse(d.est) } catch {}
    M.E = E || E0({ n: 'p0', fase: 'lobby', bloco: 0, r: 0, pedidos: [], quem: [], grupos: [] });
    E = M.E;
    if (E.fase == 'lobby') { M.resp = ''; M.vista = ''; S = null; return lobby() }
    if (Sala.dono) {                 // quem chegou no meio entra na próxima leva de respostas
      const novos = Sala.online().map(p => p.id).filter(id => !E.quem.includes(id)).slice(0, MAX - E.quem.length);
      if (novos.length) return manda({ quem: [...E.quem, ...novos] });
    }
    if (eu() < 0) { S = null; M.vista = ''; return tela(`<main class="s passa"><h2 style="margin-top:20vh">Entrando na partida…</h2></main>`) }
    if (E.fase == 'escreve') {
      if (M.resp == chaveBloco()) return;            // estou escrevendo: nada mexe na minha tela
      monta(); M.resp = '';
      if (!acabou(Sala.uid)) { const v = 'pronto' + chaveBloco(); if (M.vista != v) { M.vista = v; pronto() } return }
      if (Sala.dono && Sala.online().every(p => !E.quem.includes(p.id) || acabou(p.id))) return mostrar();
      M.vista = ''; return espera();
    }
    const v = JSON.stringify(E) + Sala.dono; if (v == M.vista) return;
    const novo = M.passo != E.n + E.fase + E.r; M.passo = E.n + E.fase + E.r; M.vista = v; M.resp = '';
    monta(); E.fase == 'revela' ? revela(novo) : E.fase == 'placar' ? placar() : fim();
  }
  function lobby() {
    const g = Sala.online(), dono = Sala.dono, falta = MIN - g.length, L = endereco(Sala.cod), foco = document.activeElement?.id;
    tela(`<main class="s"><p style="font-weight:700;text-align:center">Código da sala</p><div class="cod">${Sala.cod}</div>
<div class="bts" style="width:100%"><a class="b" id="wa" target="_blank" rel="noopener" style="text-align:center;text-decoration:none;display:grid;place-items:center" href="https://wa.me/?text=${encodeURIComponent(`Vem jogar Seja Óbvio comigo! A sala é ${Sala.cod}: ${L}`)}">Chamar no WhatsApp</a><button class="b cl" id="cop">Copiar o link</button></div>
<ul class="gente" style="margin-top:26px">${g.map((p, i) => `<li>${cara(i)}${esc(p.n)}</li>`).join('')}</ul>
<div class="fim">${dono ? `<p class="lil" style="font-size:22px">Quantos pedidos?</p><div class="qt">${[5, 10, 15].map(q => `<button data-q="${q}" aria-pressed="${q == qtd}">${q}</button>`).join('')}</div>
<button class="b" id="vai" ${falta > 0 ? 'disabled' : ''}>${falta > 0 ? (falta > 1 ? `Faltam ${falta} pessoas` : 'Falta 1 pessoa') : 'Começar'}</button>` : `<p class="vz" role="status">${falta > 0 ? 'Esperando mais gente entrar' : `${esc(Sala.nomeDono)} vai começar a partida`}</p>`}</div></main>`);
    $('#cop').onclick = async e => { try { await navigator.clipboard.writeText(L); e.target.textContent = 'Copiado' } catch { e.target.textContent = `Use o código ${Sala.cod}` } };
    if (foco && $('#' + foco)) $('#' + foco).focus();
    if (dono) {
      $('.qt').onclick = e => { const b = e.target.closest('button'); if (b) { qtd = +b.dataset.q; mem.set('qtd', qtd); $('.qt').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x == b)) } };
      $('#vai').onclick = inicia;
    }
  }
  function inicia() {
    const quem = Sala.online().slice(0, MAX).map(p => p.id); if (quem.length < MIN) return manda({ fase: 'lobby' });
    let usados = mem.get('usados', []), livres = PEDIDOS.filter(p => !usados.includes(p)); if (livres.length < qtd) { usados = []; livres = [...PEDIDOS] }
    const pedidos = embaralha(livres).slice(0, qtd); mem.set('usados', [...usados, ...pedidos]); som.ok();
    manda({ n: 'p' + (+M.E.n.slice(1) + 1), fase: 'escreve', bloco: 0, r: 0, pedidos, quem, grupos: pedidos.map(() => null) });
  }
  function pronto() {                // o toque aqui é o que deixa o iPhone abrir o teclado
    const p = eu(), n = doBloco().filter(q => S.resp[q][p] == null).length;
    tela(`<main class="s passa"><p>Todo mundo responde ao mesmo tempo</p>${cara(p, 'ri', 'big')}<div class="lil">${esc(S.nomes[p])}</div>
<p style="margin-top:14px">${n > 1 ? `São ${n} pedidos seguidos.` : 'Falta 1 pedido.'} Em cada um, você tem 5 segundos para começar a escrever e mais 5 para terminar.</p><div class="fim"><button class="b" id="vai">Valendo!</button></div></main>`, COR[p % 10]);
    $('#vai').onclick = () => { const k = S.nomes.length; M.resp = chaveBloco(); S.tela = 'responde'; S.vez = ((p - S.bloco) % k + k) % k; responde() };
  }
  function espera() {
    const E = M.E, g = E.quem.map((id, i) => ({ id, i, on: Sala.dados.gente?.[id]?.on, ok: acabou(id) })).filter(p => p.on || p.ok), falta = g.filter(p => p.on && !p.ok);
    tela(`<main class="s passa"><h2 style="font-size:clamp(38px,11vw,60px);margin-top:4vh">Pronto!</h2><p style="margin-top:12px" role="status">Falta ${esc(lista(falta.map(p => nomeDe(p.id)))) || 'pouco'}.</p>
<ul class="gente" style="width:100%;margin-top:30px">${g.map(p => `<li class="${p.ok ? '' : 'falta'}">${cara(p.i, p.ok ? 'ri' : 'oh')}${esc(nomeDe(p.id))}</li>`).join('')}</ul>
<div class="fim">${Sala.dono ? '<button class="b cl" id="vai">Mostrar sem esperar</button>' : ''}</div></main>`);
    if (Sala.dono) $('#vai').onclick = mostrar;
  }
  function mostrar() { monta(); S.r = doBloco()[0]; M.resp = ''; M.passo = M.E.n + 'revela' + S.r; revela() }

  /* ---------- as telas de jogo.js, dentro da sala ---------- */
  mem.set = (k, v) => {
    if (!M || k != 'partida') return guardaNat(k, v);
    if (!v || !S) return;
    if (S.tela == 'responde') { const p = eu(); for (const q of doBloco()) if (S.resp[q][p] != null && Sala.dados.resp?.[M.E.n]?.[q]?.[Sala.uid] == null) Sala.resp(M.E.n, q, S.resp[q][p]) }
    else if (Sala.dono && ['revela', 'placar', 'fim'].includes(S.tela)) {
      const E = E0(M.E, { fase: S.tela, bloco: S.bloco, r: S.r, grupos: S.grupos }), j = JSON.stringify(E);
      M.passo = E.n + E.fase + E.r; M.vista = j + true; if (j != JSON.stringify(M.E)) { M.E = E; Sala.est(E) }
    }
  };
  const copia = t => {               // quem não é dono só assiste
    if (!M || Sala.dono) return;
    const g = $('.gr'); if (g) { g.onclick = null; g.classList.add('so'); $('.dica').textContent = '' }
    const f = $('.pe') || $('.fim'); f.innerHTML = `<p class="vz">${esc(Sala.nomeDono)} ${t}</p>`;
  };
  const fimResp = () => { M.resp = ''; chegou() };
  revela = (a, s) => { nat.revela(a, s); copia('passa para o próximo') };
  placar = () => { nat.placar(); copia('começa a próxima rodada') };
  fim = () => { nat.fim(); copia('escolhe se tem outra partida') };
  passa = () => !M ? nat.passa() : S.tela == 'responde' ? fimResp() : manda({ fase: 'escreve', bloco: S.bloco });
  junta = () => M ? fimResp() : nat.junta();
  comecar = () => M ? inicia() : nat.comecar();
  quem = f => M ? manda({ fase: 'lobby', quem: [], pedidos: [], grupos: [], bloco: 0, r: 0 }) : nat.quem(f);
  if (casa?.sala) porta(casa.sala); else if ($('.capa')) capa();
}
