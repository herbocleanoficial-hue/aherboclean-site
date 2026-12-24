let regiao = "padrao", tipoConta = "Pessoa Física", catAtual = "Mais agendados", buscaTexto = "", userLogado = null, sb = null;
let dadosCep = JSON.parse(localStorage.getItem("herbo_cep_pf") || "null");
let empresa = JSON.parse(localStorage.getItem("herbo_empresa") || "null");
let carrinho = JSON.parse(localStorage.getItem("herbo_carrinho") || "[]");
const FATORES = { padrao: 0.80, nobre: 1.0 };

const HORARIOS_DISPONIVEIS = [
  { hora: "08:00", turno: "Comercial" },
  { hora: "10:00", turno: "Comercial" },
  { hora: "12:00", turno: "Comercial" },
  { hora: "14:00", turno: "Comercial" },
  { hora: "16:00", turno: "Comercial" },
  { hora: "18:30", turno: "Noturno" },
  { hora: "20:30", turno: "Noturno" }
];

const CIDADES_ABC = ["santo andre", "sao bernardo do campo", "maua"];
const CATS = ["Mais agendados", "Todos", "Sofás e Estofados", "Colchões e Cama", "Cadeiras e Poltronas", "Tapetes e Carpetes", "Corporativo", "Automotivo e Frota", "Impermeabilização", "Itens Especiais"];

const AVALIACOES_EXEMPLO = [
  { nome: "Patrícia", info: "Limpeza de Sofá + 3 serviços", texto: "Foi muito atencioso e dedicado no trabalho." },
  { nome: "Hélio", info: "Limpeza de Sofá", texto: "Foram atenciosos e realizaram o serviço com muito cuidado." },
  { nome: "Jéssica", info: "Limpeza de Sofá", texto: "Meu sofá estava precisando muito da lavagem! O profissional fez um trabalho incrível." },
  { nome: "Simone", info: "Limpeza de Colchão", texto: "Pontuais, educados e o colchão ficou novo e cheiroso." }
];

const SERVICOS = [
  // PRINCIPAIS EM DESTAQUE
  { id:"limp-sofa", tipoCfg:"sofa", top:true, imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Sofá Retrátil", desc:"Tecnologia de ponta e extração a vácuo para remover sujeiras, ácaros e odores sem danificar o tecido. Resultado: estofado limpo, renovado e seco em poucas horas.", tempo:"1h 30min", preco:338.60, img:"midia/real/studio-sofa-retratil.jpg" },
  { id:"limp-colchao", tipoCfg:"colchao", top:true, imp:false, cat:"Colchões e Cama", nome:"Limpeza de Colchão (Solteiro, Padrão, Queen e King)", desc:"Extração profunda e sanitização frente e verso eliminando ácaros, fungos e manchas.", tempo:"1h", preco:249.00, img:"midia/real/studio-colchao.png" },
  { id:"limp-cadeira", tipoCfg:"cadeira", top:true, imp:false, cat:"Cadeiras e Poltronas", nome:"Limpeza de Cadeira Estofada", desc:"Higienização completa de cadeiras estofadas (opção Assento e Encosto ou Só Assento).", tempo:"20 min", preco:55.00, img:"midia/real/studio-cadeira.jpg" },

  // DEMAIS SERVIÇOS DO CATÁLOGO
  { id:"limp-poltrona", tipoCfg:"padrao", top:true, imp:false, cat:"Cadeiras e Poltronas", nome:"Limpeza de Poltrona", desc:"Poltronas fixas, decorativas ou reclináveis (valor por unidade).", tempo:"40 min", preco:169.00, img:"midia/real/studio-poltrona-reclinavel.jpg" },
  { id:"limp-tapete", tipoCfg:"padrao", top:true, imp:false, cat:"Tapetes e Carpetes", nome:"Limpeza de Tapete", desc:"Limpeza técnica de tapetes de fibras naturais, sintéticas ou pelo alto.", tempo:"45 min", preco:199.00, img:"midia/real/studio-tapete.png" },
  { id:"limp-ar", tipoCfg:"padrao", top:true, imp:false, cat:"Itens Especiais", nome:"Limpeza de Ar Condicionado", desc:"Higienização técnica de filtros, serpentina e bandeja.", tempo:"1h", preco:189.00, img:"midia/real/studio-ar.png" },
  { id:"limp-auto", tipoCfg:"padrao", top:true, imp:false, cat:"Automotivo e Frota", nome:"Limpeza de Automóvel", desc:"Higienização profunda de bancos e interior de veículos.", tempo:"2h 30min", preco:319.00, img:"midia/real/carro.jpg" },
  { id:"corp-esc", tipoCfg:"padrao", top:true, imp:false, cat:"Corporativo", nome:"Higienização Corporativa (Escritório / CNPJ)", desc:"Cadeiras ergonômicas, poltronas de recepção e estofados empresariais.", tempo:"2h", preco:299.00, img:"midia/real/studio-escritorio.png" },
  { id:"limp-teatro", tipoCfg:"padrao", top:false, imp:false, cat:"Corporativo", nome:"Limpeza de Poltronas de Teatro (por assento)", desc:"Higienização profunda de poltronas estofadas de teatro e auditório.", tempo:"15 min", preco:49.00, img:"midia/real/studio-escritorio.png" },
  { id:"limp-cinema", tipoCfg:"padrao", top:false, imp:false, cat:"Corporativo", nome:"Limpeza de Poltronas de Cinema (por assento)", desc:"Extração profunda e remoção de odores em salas de cinema.", tempo:"15 min", preco:49.00, img:"midia/real/studio-escritorio.png" },
  { id:"limp-persiana", tipoCfg:"padrao", top:false, imp:false, cat:"Tapetes e Carpetes", nome:"Limpeza de Persiana (por m²)", desc:"Higienização técnica de persianas rolô, romana, vertical ou horizontal.", tempo:"40 min", preco:75.00, img:"midia/real/studio-tapete.png" },
  { id:"limp-cortina", tipoCfg:"padrao", top:false, imp:false, cat:"Tapetes e Carpetes", nome:"Limpeza de Cortina (por m²)", desc:"Higienização e revitalização de cortinas de tecido, voil ou blackout.", tempo:"50 min", preco:85.00, img:"midia/real/studio-tapete.png" },
  { id:"limp-box", tipoCfg:"padrao", top:false, imp:false, cat:"Colchões e Cama", nome:"Limpeza de Base Box", desc:"Higienização externa de base box solteiro, casal ou queen.", tempo:"40 min", preco:149.00, img:"midia/real/studio-colchao.png" },
  { id:"limp-cabec", tipoCfg:"padrao", top:false, imp:false, cat:"Colchões e Cama", nome:"Limpeza de Cabeceira Estofada", desc:"Limpeza profunda de cabeceiras em tecido, linho ou suede.", tempo:"50 min", preco:179.00, img:"midia/real/studio-colchao.png" },
  { id:"limp-canto", tipoCfg:"sofa", top:false, imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Canto Alemão", desc:"Higienização completa de assentos e encostos sob medida.", tempo:"1h 30min", preco:279.00, img:"midia/real/studio-sofa.png" },
  { id:"limp-recam", tipoCfg:"padrao", top:false, imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Récamier / Divã", desc:"Limpeza profunda de récamier, divã ou calçadeira estofada.", tempo:"40 min", preco:159.00, img:"midia/real/studio-poltrona-reclinavel.jpg" },
  { id:"limp-puff", tipoCfg:"padrao", top:false, imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Puff", desc:"Puff decorativo pequeno, médio ou baú.", tempo:"30 min", preco:85.00, img:"midia/real/studio-poltrona.png" },
  { id:"limp-bebe", tipoCfg:"padrao", top:false, imp:false, cat:"Itens Especiais", nome:"Limpeza de Bebê Conforto / Carrinho", desc:"Sanitização hipoalergênica segura para bebês.", tempo:"40 min", preco:119.00, img:"midia/real/bebe.jpg" }
];

const norm = s => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const podeVerPreco = () => userLogado && (tipoConta === "Pessoa Física" ? !!dadosCep : !!empresa);
const formatBRL = v => (Math.round(v * 100) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const brlRegiao = v => formatBRL(v * FATORES[regiao]);

async function initAuth() {
  if (!window.supabase || !window.HERBO_CFG) return;
  sb = window.supabase.createClient(window.HERBO_CFG.url, window.HERBO_CFG.key);
  const { data: { user } } = await sb.auth.getUser();
  userLogado = user;
  const authArea = document.getElementById("auth-area");
  if (user && authArea) {
    authArea.textContent = "";
    if (user.email.toLowerCase() === window.HERBO_CFG.admin.toLowerCase()) {
      const a = document.createElement("a"); a.href = "admin.html"; a.className = "btn-green"; a.textContent = "👑 Painel Admin"; authArea.appendChild(a);
    }
    const b = document.createElement("button"); b.className = "btn-outline"; b.textContent = "👤 " + user.email.split("@")[0] + " (Sair)"; b.onclick = sairGoogle; authArea.appendChild(b);
    await sb.from("perfis").upsert({ id: user.id, email: user.email, nome: user.user_metadata?.full_name || user.email, tipo_conta: tipoConta, endereco: dadosCep?.end || empresa?.end || null, cnpj: empresa?.cnpj || null, razao_social: empresa?.razao || null });
  }
  atualizarBarraLocal();
  renderServicos();
}

window.loginGoogle = () => sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href } });
window.sairGoogle = async () => { await sb.auth.signOut(); location.reload(); };

window.mudarTipo = t => {
  tipoConta = t;
  document.getElementById("btn-pf").classList.toggle("active", t === "Pessoa Física");
  document.getElementById("btn-pj").classList.toggle("active", t === "Empresas");
  atualizarBarraLocal();
  renderServicos();
};

function atualizarBarraLocal() {
  const box = document.getElementById("cnpj-box");
  if (!box) return;
  box.textContent = "";
  if (!userLogado) { box.classList.remove("show"); return; }
  box.classList.add("show");
  const tit = document.createElement("strong"); tit.style.color = "#147a43";
  const row = document.createElement("div"); row.className = "cnpj-row";
  const inp = document.createElement("input"); inp.className = "cnpj-inp";
  const btn = document.createElement("button"); btn.className = "btn-green";
  const st = document.createElement("div"); st.style.cssText = "margin-top:8px;font-weight:700;font-size:.88rem;";

  if (tipoConta === "Pessoa Física") {
    regiao = dadosCep?.nobre ? "nobre" : "padrao";
    tit.textContent = "📍 Pessoa Física — Informe seu CEP para liberar os valores da sua região:";
    inp.id = "cep-pf"; inp.placeholder = "00000-000"; inp.maxLength = 9; inp.value = dadosCep?.cep || "";
    btn.textContent = "Confirmar CEP"; btn.onclick = validarCepPF;
    st.id = "cep-st"; if (dadosCep) st.textContent = "✓ " + dadosCep.end + (dadosCep.nobre ? " (Tabela São Paulo)" : " (Região ABC — 20% de desconto aplicado)");
  } else {
    regiao = empresa?.abc ? "padrao" : "nobre";
    tit.textContent = "🏢 Empresas — Informe o CNPJ para liberar a contratação:";
    inp.id = "cnpj-inp"; inp.placeholder = "00.000.000/0000-00"; inp.maxLength = 18; inp.value = empresa?.cnpj || "";
    btn.textContent = "Consultar CNPJ"; btn.onclick = consultarCnpj;
    st.id = "cnpj-status"; if (empresa) st.textContent = "✓ " + empresa.razao + " | " + empresa.end;
  }
  row.append(inp, btn); box.append(tit, row, st);
}

window.validarCepPF = async () => {
  const c = document.getElementById("cep-pf").value.replace(/\D/g, "");
  const st = document.getElementById("cep-st");
  if (c.length !== 8) { st.textContent = "Digite um CEP válido com 8 números."; return; }
  st.textContent = "Consultando CEP...";
  try {
    const r = await fetch(["https:/","viacep.com.br","ws",c,"json",""].join("/"));
    const d = await r.json();
    if (d.erro) { st.textContent = "CEP não encontrado."; return; }
    const ehAbc = CIDADES_ABC.includes(norm(d.localidade));
    const isNobre = !ehAbc;
    regiao = isNobre ? "nobre" : "padrao";
    dadosCep = { cep: c, end: d.logradouro + " - " + d.bairro + ", " + d.localidade + "/" + d.uf, nobre: isNobre };
    localStorage.setItem("herbo_cep_pf", JSON.stringify(dadosCep));
    st.textContent = "✓ " + dadosCep.end + (isNobre ? " (Tabela São Paulo)" : " (Região ABC — 20% de desconto aplicado)");
    if (userLogado && sb) await sb.from("perfis").update({ endereco: dadosCep.end, tipo_conta: "Pessoa Física" }).eq("id", userLogado.id);
    renderServicos();
  } catch (e) { st.textContent = "Erro ao consultar CEP."; }
};

window.consultarCnpj = async () => {
  const c = document.getElementById("cnpj-inp").value.replace(/\D/g, "");
  const st = document.getElementById("cnpj-status");
  if (c.length !== 14) { st.textContent = "Digite 14 números."; return; }
  st.textContent = "Consultando Receita Federal...";
  for (const u of [["https:/","brasilapi.com.br","api","cnpj","v1",c].join("/"), ["https:/","publica.cnpj.ws","cnpj",c].join("/"), ["https:/","minhareceita.org",c].join("/")]) {
    try {
      const r = await fetch(u); if (!r.ok) continue;
      const d = await r.json();
      const razao = d.razao_social || d.nome_fantasia || d.estabelecimento?.nome_fantasia;
      if (razao) {
        const cidade = d.estabelecimento?.cidade?.nome || d.municipio || "";
        const ehAbc = CIDADES_ABC.includes(norm(cidade));
        regiao = ehAbc ? "padrao" : "nobre";
        const end = d.estabelecimento ? (d.estabelecimento.logradouro + ", " + d.estabelecimento.numero) : (d.logradouro + ", " + d.numero + " - " + d.municipio);
        empresa = { cnpj: c, razao, end, abc: ehAbc };
        localStorage.setItem("herbo_empresa", JSON.stringify(empresa));
        st.textContent = "✓ " + razao + " | 📍 " + end;
        renderServicos();
        return;
      }
    } catch (e) {}
  }
  st.textContent = "CNPJ não encontrado.";
};

function renderCats() {
  const headerBar = document.querySelector(".cat-header");
  if (headerBar && !document.getElementById("hc-search")) {
    const inp = document.createElement("input");
    inp.id = "hc-search"; inp.className = "reg-select"; inp.style.minWidth = "260px";
    inp.placeholder = "🔍 O que você quer limpar hoje?";
    inp.oninput = e => { buscaTexto = norm(e.target.value); renderServicos(); };
    headerBar.appendChild(inp);
  }
  const box = document.getElementById("cats-row");
  if (!box) return;
  box.textContent = "";
  CATS.forEach(c => {
    const b = document.createElement("button");
    b.className = "cat-pill" + (c === catAtual ? " active" : "");
    b.textContent = c;
    b.onclick = () => { catAtual = c; renderCats(); renderServicos(); };
    box.appendChild(b);
  });
}

function renderServicos() {
  const grid = document.getElementById("services-grid");
  if (!grid) return;
  grid.textContent = "";
  const liberado = podeVerPreco();
  const filtrados = SERVICOS.filter(s => {
    const matchCat = catAtual === "Todos" || (catAtual === "Mais agendados" ? s.top : s.cat === catAtual);
    const matchBusca = !buscaTexto || norm(s.nome).includes(buscaTexto) || norm(s.desc).includes(buscaTexto);
    return matchCat && matchBusca;
  });

  filtrados.forEach(s => {
    const card = document.createElement("div"); card.className = "card"; card.style.cursor = "pointer";
    card.onclick = () => abrirDetalhesServico(s);

    const img = document.createElement("img"); img.src = s.img; img.alt = s.nome;
    const body = document.createElement("div"); body.className = "card-body";
    const tit = document.createElement("div"); tit.className = "card-title"; tit.textContent = s.nome + " ⭐ 5";
    const desc = document.createElement("div"); desc.className = "card-desc"; desc.textContent = s.desc;
    const tm = document.createElement("div"); tm.className = "card-time"; tm.textContent = "🕒 Duração estimada: " + s.tempo;
    body.append(tit, desc, tm);

    const btnVer = document.createElement("button");
    btnVer.className = "btn-green";
    btnVer.style.width = "100%";
    btnVer.textContent = liberado ? ("A partir de " + brlRegiao(s.preco) + " • Configurar →") : "Ver detalhes e valores →";
    body.appendChild(btnVer);

    card.append(img, body);
    grid.appendChild(card);
  });
}

function garantirModal() {
  let bg = document.getElementById("hc-modal-bg");
  if (!bg) {
    bg = document.createElement("div");
    bg.id = "hc-modal-bg";
    bg.style.cssText = "position:fixed;inset:0;background:rgba(15,28,21,.6);z-index:995;display:none;align-items:center;justify-content:center;padding:16px;overflow-y:auto;";
    bg.onclick = e => { if (e.target === bg) bg.style.display = "none"; };
    document.body.appendChild(bg);
  }
  return bg;
}

window.abrirDetalhesServico = (s) => {
  const bg = garantirModal();
  bg.textContent = "";
  bg.style.display = "flex";

  const box = document.createElement("div");
  box.style.cssText = "background:#fff;border-radius:18px;max-width:860px;width:100%;max-height:90vh;overflow-y:auto;padding:24px;position:relative;box-shadow:0 20px 50px rgba(0,0,0,.25);";

  const close = document.createElement("button");
  close.textContent = "✕";
  close.style.cssText = "position:sticky;top:0;float:right;background:#f1f7f3;border:none;border-radius:999px;width:34px;height:34px;font-weight:800;cursor:pointer;color:#147a43;";
  close.onclick = () => { bg.style.display = "none"; };
  box.appendChild(close);

  const topGrid = document.createElement("div");
  topGrid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px;align-items:start;";

  const img = document.createElement("img");
  img.src = s.img;
  img.style.cssText = "width:100%;height:260px;object-fit:cover;border-radius:14px;background:#0b0b0b;";

  const info = document.createElement("div");
  const crumb = document.createElement("div");
  crumb.style.cssText = "font-size:.8rem;color:#566a5f;margin-bottom:6px;";
  crumb.textContent = "Início / " + s.cat + " / " + s.nome;

  const h2 = document.createElement("h2");
  h2.style.cssText = "font-size:1.45rem;color:#12261c;margin-bottom:6px;";
  h2.textContent = s.nome + " ⭐ 5";

  const pDesc = document.createElement("p");
  pDesc.style.cssText = "font-size:.9rem;color:#566a5f;line-height:1.5;margin-bottom:14px;";
  pDesc.textContent = s.desc + " Garantia de 7 dias: ou você ama o resultado, ou devolvemos seu dinheiro.";

  const benTit = document.createElement("strong");
  benTit.style.cssText = "display:block;font-size:.9rem;color:#12261c;margin-bottom:8px;";
  benTit.textContent = "Benefícios inclusos neste serviço:";

  const benList = document.createElement("div");
  benList.style.cssText = "display:flex;flex-direction:column;gap:6px;font-size:.84rem;color:#2c4236;margin-bottom:18px;";
  [
    "✓ Pagamento em até 12x no crédito ou Pix",
    "✓ Taxa de serviço gratuita",
    "✓ Taxa de deslocamento gratuita",
    "✓ Pós-venda online 24h",
    "✓ 7 dias de garantia"
  ].forEach(b => {
    const item = document.createElement("div");
    item.textContent = b;
    benList.appendChild(item);
  });

  const btnAvancar = document.createElement("button");
  btnAvancar.className = "btn-green";
  btnAvancar.style.cssText = "width:100%;padding:13px;font-size:1rem;";
  if (!userLogado) {
    btnAvancar.textContent = "🔒 Entrar com Google para ver valores";
    btnAvancar.onclick = () => { bg.style.display = "none"; loginGoogle(); };
  } else if (!podeVerPreco()) {
    btnAvancar.textContent = tipoConta === "Pessoa Física" ? "📍 Informe seu CEP no topo para ver valores" : "🏢 Consulte o CNPJ no topo para ver valores";
    btnAvancar.onclick = () => { bg.style.display = "none"; window.scrollTo({ top: 0, behavior: "smooth" }); };
  } else {
    btnAvancar.textContent = "Ver valores e personalizar →";
    btnAvancar.onclick = () => abrirConfiguradorServico(s);
  }

  info.append(crumb, h2, pDesc, benTit, benList, btnAvancar);
  topGrid.append(img, info);
  box.appendChild(topGrid);

  const revTit = document.createElement("strong");
  revTit.style.cssText = "display:block;margin-top:22px;margin-bottom:10px;font-size:.92rem;color:#12261c;";
  revTit.textContent = "Quem já utilizou este serviço:";
  const revRow = document.createElement("div");
  revRow.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;";
  AVALIACOES_EXEMPLO.forEach(av => {
    const c = document.createElement("div");
    c.style.cssText = "border:1px solid #e2ede6;border-radius:12px;padding:10px;background:#fafdfb;font-size:.8rem;";
    const nm = document.createElement("strong"); nm.style.color = "#147a43"; nm.textContent = "👤 " + av.nome + " ⭐ 5";
    const sub = document.createElement("div"); sub.style.cssText = "color:#566a5f;font-size:.75rem;margin:3px 0;"; sub.textContent = av.info;
    const tx = document.createElement("div"); tx.style.color = "#2c4236"; tx.textContent = av.texto;
    c.append(nm, sub, tx);
    revRow.appendChild(c);
  });
  box.append(revTit, revRow);
  bg.appendChild(box);
};

window.abrirConfiguradorServico = (s) => {
  const bg = garantirModal();
  bg.textContent = "";
  bg.style.display = "flex";

  const box = document.createElement("div");
  box.style.cssText = "background:#fff;border-radius:18px;max-width:520px;width:100%;max-height:92vh;overflow-y:auto;padding:22px;position:relative;box-shadow:0 20px 50px rgba(0,0,0,.25);";

  const topBar = document.createElement("div");
  topBar.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e6efe9;padding-bottom:12px;margin-bottom:14px;";
  const backBtn = document.createElement("button");
  backBtn.textContent = "← Voltar";
  backBtn.style.cssText = "background:none;border:none;color:#147a43;font-weight:700;cursor:pointer;font-size:.9rem;";
  backBtn.onclick = () => abrirDetalhesServico(s);
  const title = document.createElement("strong");
  title.style.fontSize = "1.05rem";
  title.textContent = s.nome;
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "✕";
  closeBtn.style.cssText = "background:#f1f7f3;border:none;border-radius:999px;width:30px;height:30px;font-weight:800;cursor:pointer;color:#147a43;";
  closeBtn.onclick = () => { bg.style.display = "none"; };
  topBar.append(backBtn, title, closeBtn);
  box.appendChild(topBar);

  const cfg = {
    lugares: 2,
    modelo: "Sofá Retrátil",
    material: "Tecido",
    colchaoTam: "Solteiro",
    colchaoLados: "Frente e Verso",
    cadeiraTipo: "Assento e Encosto",
    frequencia: "Única vez",
    tipoServico: "Limpeza",
    limpezaPet: false,
    qtd: 1
  };

  function criarGrupoPills(titulo, opcoes, getter, setter) {
    const wrap = document.createElement("div");
    wrap.style.marginBottom = "14px";
    const lbl = document.createElement("strong");
    lbl.style.cssText = "display:block;font-size:.88rem;color:#12261c;margin-bottom:8px;";
    lbl.textContent = titulo;
    const row = document.createElement("div");
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;";

    function renderPills() {
      row.textContent = "";
      opcoes.forEach(op => {
        const val = typeof op === "object" ? op.v : op;
        const txt = typeof op === "object" ? op.l : op;
        const ativo = getter() === val;
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = txt;
        b.style.cssText = ativo
          ? "padding:7px 14px;border-radius:999px;border:1.5px solid #147a43;background:#147a43;color:#fff;font-weight:700;font-size:.82rem;cursor:pointer;"
          : "padding:7px 14px;border-radius:999px;border:1.5px solid #d5e5dc;background:#fff;color:#2c4236;font-weight:600;font-size:.82rem;cursor:pointer;";
        b.onclick = () => { setter(val); renderPills(); atualizarTotal(); };
        row.appendChild(b);
      });
    }
    renderPills();
    wrap.append(lbl, row);
    box.appendChild(wrap);
  }

  if (s.tipoCfg === "sofa") {
    const listaLugares = Array.from({ length: 11 }, (_, idx) => idx + 2);
    criarGrupoPills("Qual o número de pessoas sentadas? (aprox. 60 cm por lugar)", listaLugares, () => cfg.lugares, v => cfg.lugares = v);
    criarGrupoPills("Qual o modelo?", ["Sofá Retrátil", "Sofá Comum", "Sofá de Canto", "Sofá com Chaise", "Sofá-Cama"], () => cfg.modelo, v => cfg.modelo = v);
    criarGrupoPills("Qual o material?", ["Tecido", "Couro"], () => cfg.material, v => cfg.material = v);
  } else if (s.tipoCfg === "colchao") {
    criarGrupoPills("Qual o tamanho do colchão?", ["Solteiro", "Padrão (Casal)", "Queen", "King"], () => cfg.colchaoTam, v => cfg.colchaoTam = v);
    criarGrupoPills("Quais lados higienizar?", ["Frente e Verso", "Apenas um lado"], () => cfg.colchaoLados, v => cfg.colchaoLados = v);
  } else if (s.tipoCfg === "cadeira") {
    criarGrupoPills("Qual o estofamento da cadeira?", ["Assento e Encosto", "Só Assento"], () => cfg.cadeiraTipo, v => cfg.cadeiraTipo = v);
    criarGrupoPills("Qual o material?", ["Tecido", "Couro / Courino"], () => cfg.material, v => cfg.material = v);
  }

  criarGrupoPills("Você quer realizar o serviço com qual frequência?", ["Única vez", "Semestral (-15%)", "Anual (-10%)"], () => cfg.frequencia, v => cfg.frequencia = v);

  const infoFreq = document.createElement("div");
  infoFreq.style.cssText = "background:#f2faf5;border:1px solid #cde5d6;border-radius:12px;padding:10px 12px;font-size:.8rem;color:#1e4631;margin-bottom:14px;line-height:1.45;";
  infoFreq.textContent = "✓ Semestral: 15% de desconto agora, 17,5% na 1ª renovação e 20% na 2ª renovação. Cancelamento gratuito até 24h antes.";
  box.appendChild(infoFreq);

  criarGrupoPills("Quais serviços você quer realizar?", ["Limpeza", "Impermeabilização", "Limpeza e Impermeabilização"], () => cfg.tipoServico, v => cfg.tipoServico = v);

  const petRow = document.createElement("label");
  petRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;border:1px solid #dcebe2;border-radius:12px;padding:10px 12px;margin-bottom:16px;cursor:pointer;font-size:.86rem;font-weight:700;color:#12261c;";
  const petTxt = document.createElement("span");
  petTxt.textContent = "🐾 Adicional Limpeza Pet (remoção profunda de pelos e odores)";
  const petChk = document.createElement("input");
  petChk.type = "checkbox";
  petChk.onchange = e => { cfg.limpezaPet = e.target.checked; atualizarTotal(); };
  petRow.append(petTxt, petChk);
  box.appendChild(petRow);

  const foot = document.createElement("div");
  foot.style.cssText = "display:flex;gap:12px;align-items:center;border-top:1px solid #e6efe9;padding-top:14px;";

  const qBox = document.createElement("div");
  qBox.className = "qty";
  const bMenos = document.createElement("button"); bMenos.textContent = "-";
  const spQtd = document.createElement("span"); spQtd.textContent = "1";
  const bMais = document.createElement("button"); bMais.textContent = "+";
  bMenos.onclick = () => { cfg.qtd = Math.max(1, cfg.qtd - 1); spQtd.textContent = cfg.qtd; atualizarTotal(); };
  bMais.onclick = () => { cfg.qtd += 1; spQtd.textContent = cfg.qtd; atualizarTotal(); };
  qBox.append(bMenos, spQtd, bMais);

  const btnAdd = document.createElement("button");
  btnAdd.className = "btn-green";
  btnAdd.style.cssText = "flex:1;padding:13px;font-size:.98rem;";

  function calcularPrecoUnitarioSP() {
    let base = s.preco;

    if (s.tipoCfg === "sofa") {
      base = 338.60 + (cfg.lugares - 2) * 65.00;
      if (cfg.modelo === "Sofá Comum") base -= 30.00;
      if (cfg.modelo === "Sofá de Canto") base += 60.00;
      if (cfg.modelo === "Sofá com Chaise") base += 45.00;
      if (cfg.modelo === "Sofá-Cama") base += 40.00;
      if (cfg.material === "Couro") base += 40.00;
    } else if (s.tipoCfg === "colchao") {
      const tabelaColchao = { "Solteiro": 199.00, "Padrão (Casal)": 249.00, "Queen": 299.00, "King": 349.00 };
      base = tabelaColchao[cfg.colchaoTam] || 249.00;
      if (cfg.colchaoLados === "Apenas um lado") base = base * 0.75;
    } else if (s.tipoCfg === "cadeira") {
      base = cfg.cadeiraTipo === "Só Assento" ? 39.00 : 55.00;
      if (cfg.material === "Couro / Courino") base += 10.00;
    }

    if (cfg.tipoServico === "Impermeabilização") base = base * 1.45;
    else if (cfg.tipoServico === "Limpeza e Impermeabilização") base = base * 2.15;

    if (cfg.limpezaPet) base += 39.90;

    if (cfg.frequencia === "Semestral (-15%)") base = base * 0.85;
    else if (cfg.frequencia === "Anual (-10%)") base = base * 0.90;

    return base;
  }

  function atualizarTotal() {
    const unitFinal = Math.round(calcularPrecoUnitarioSP() * FATORES[regiao] * 100) / 100;
    const totalFinal = unitFinal * cfg.qtd;
    btnAdd.textContent = "Adicionar • " + formatBRL(totalFinal);
  }

  btnAdd.onclick = () => {
    const unitFinal = Math.round(calcularPrecoUnitarioSP() * FATORES[regiao] * 100) / 100;
    let detalhes = new Array(cfg.tipoServico, cfg.frequencia);
    if (s.tipoCfg === "sofa") detalhes.unshift(cfg.lugares + " lugares", cfg.modelo, cfg.material);
    if (s.tipoCfg === "colchao") detalhes.unshift(cfg.colchaoTam, cfg.colchaoLados);
    if (s.tipoCfg === "cadeira") detalhes.unshift(cfg.cadeiraTipo, cfg.material);
    if (cfg.limpezaPet) detalhes.push("+ Limpeza Pet");

    const nomeCompleto = s.nome + " (" + detalhes.join(" • ") + ")";
    carrinho.push({ id: s.id + "-" + Date.now(), nome: nomeCompleto, preco: unitFinal, qtd: cfg.qtd, regiao });
    localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho));
    document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
    bg.style.display = "none";
    abrirCarrinho();
  };

  atualizarTotal();
  foot.append(qBox, btnAdd);
  box.appendChild(foot);
  bg.appendChild(box);
};

window.abrirCarrinho = async () => {
  const list = document.getElementById("cart-items"), liberado = podeVerPreco();
  list.textContent = "";
  let tot = 0;
  if (carrinho.length === 0) {
    const p = document.createElement("p"); p.style.cssText = "text-align:center;color:#566a5f;margin-top:40px;"; p.textContent = "Carrinho vazio."; list.appendChild(p);
  } else {
    carrinho.forEach((it, i) => {
      tot += it.preco * it.qtd;
      const row = document.createElement("div"); row.style.cssText = "border:1px solid #e2ede6;border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;";
      const info = document.createElement("div"); info.style.fontSize = ".85rem"; info.textContent = it.qtd + "x " + it.nome + " — " + (liberado ? formatBRL(it.preco * it.qtd) : "🔒 Oculto");
      const rm = document.createElement("button"); rm.textContent = "Remover"; rm.style.cssText = "background:none;border:none;color:#c0392b;font-weight:700;cursor:pointer;flex-shrink:0;";
      rm.onclick = () => { carrinho.splice(i, 1); localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho)); document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0); abrirCarrinho(); };
      row.append(info, rm); list.appendChild(row);
    });

    if (liberado) {
      const amanha = new Date(Date.now() + 86400000).toISOString().split("T").shift();
      const agBox = document.createElement("div"); agBox.style.cssText = "background:#f4faf6;border:1px solid #cbe0d3;border-radius:12px;padding:12px;margin-top:8px;";
      const agTit = document.createElement("strong"); agTit.style.cssText = "color:#147a43;font-size:.88rem;display:block;margin-bottom:8px;"; agTit.textContent = "📅 Escolha Data e Horário (Seg a Dom • Comercial e Noturno):";
      const dtInp = document.createElement("input"); dtInp.type = "date"; dtInp.id = "ag-data"; dtInp.className = "cnpj-inp"; dtInp.style.cssText = "width:100%;margin-bottom:8px;"; dtInp.min = amanha; dtInp.value = amanha; dtInp.onchange = carregarHorariosLivres;
      const hrSel = document.createElement("select"); hrSel.id = "ag-hora"; hrSel.className = "cnpj-inp"; hrSel.style.cssText = "width:100%;margin-bottom:8px;";
      const nmInp = document.createElement("input"); nmInp.type = "text"; nmInp.id = "ag-nome"; nmInp.className = "cnpj-inp"; nmInp.style.cssText = "width:100%;margin-bottom:8px;"; nmInp.placeholder = "👤 Nome Completo do Responsável (Obrigatório)"; nmInp.required = true;
      nmInp.value = tipoConta === "Pessoa Física" ? (userLogado?.user_metadata?.full_name || "") : "";
      const cpInp = document.createElement("input"); cpInp.type = "text"; cpInp.id = "ag-comp"; cpInp.className = "cnpj-inp"; cpInp.style.cssText = "width:100%;margin-bottom:8px;"; cpInp.placeholder = "🏠 Número / Bloco / Apartamento";
      const waInp = document.createElement("input"); waInp.type = "tel"; waInp.id = "ag-whats"; waInp.className = "cnpj-inp"; waInp.style.width = "100%"; waInp.placeholder = "📱 WhatsApp com DDD (Obrigatório)"; waInp.maxLength = 15; waInp.required = true;
      waInp.oninput = e => {
        let v = e.target.value.replace(/\D/g, "").slice(0, 11);
        if (v.length > 6) e.target.value = "(" + v.slice(0,2) + ") " + v.slice(2,7) + "-" + v.slice(7);
        else if (v.length > 2) e.target.value = "(" + v.slice(0,2) + ") " + v.slice(2);
        else e.target.value = v;
      };
      agBox.append(agTit, dtInp, hrSel, nmInp, cpInp, waInp);
      list.appendChild(agBox);
      setTimeout(carregarHorariosLivres, 50);
    }
  }

  document.getElementById("cart-total").textContent = liberado ? formatBRL(tot) : "🔒 Oculto";
  const act = document.getElementById("cart-action"); act.textContent = "";
  if (carrinho.length > 0) {
    const go = document.createElement("button"); go.className = "btn-green"; go.style.cssText = "width:100%;padding:12px;";
    if (!liberado) { go.textContent = "Complete Login e CEP/CNPJ acima"; go.onclick = fecharCarrinho; }
    else { go.textContent = "Pagar Agora (Asaas) e Confirmar Agenda →"; go.onclick = () => finalizarPedidoAsaas(tot); }
    act.appendChild(go);
  }
  document.getElementById("drawer-bg").classList.add("open");
};

window.carregarHorariosLivres = async () => {
  const dt = document.getElementById("ag-data")?.value;
  const sel = document.getElementById("ag-hora");
  if (!dt || !sel) return;
  let ocupados = new Array();
  if (sb) {
    const { data } = await sb.rpc("consultar_horarios_ocupados", { data_consulta: dt });
    if (data) ocupados = data.map(x => x.horario);
  }
  sel.textContent = "";
  HORARIOS_DISPONIVEIS.forEach(h => {
    const occ = ocupados.includes(h.hora);
    const opt = document.createElement("option");
    opt.value = h.hora; opt.disabled = occ;
    opt.textContent = h.hora + " (" + h.turno + ")" + (occ ? " — OCUPADO" : " — Disponível");
    sel.appendChild(opt);
  });
};

window.finalizarPedidoAsaas = async (total) => {
  const dt = document.getElementById("ag-data")?.value;
  const hr = document.getElementById("ag-hora")?.value;
  const nomeResp = (document.getElementById("ag-nome")?.value || "").trim();
  const comp = (document.getElementById("ag-comp")?.value || "").trim();
  const whatsRaw = (document.getElementById("ag-whats")?.value || "").replace(/\D/g, "");
  const whatsFmt = document.getElementById("ag-whats")?.value || "";

  if (!dt || !hr) return alert("Selecione a data e o horário desejado.");
  if (nomeResp.length < 3) { document.getElementById("ag-nome")?.focus(); return alert("Por favor, informe o seu Nome Completo antes de concluir."); }
  if (whatsRaw.length < 10) { document.getElementById("ag-whats")?.focus(); return alert("Por favor, informe um número de WhatsApp válido com DDD antes de concluir."); }

  const endFinal = (tipoConta === "Pessoa Física" ? dadosCep.end : empresa.end) + (comp ? " • " + comp : "") + " | WhatsApp: " + whatsFmt;
  const nomeFinal = tipoConta === "Pessoa Física" ? nomeResp : empresa.razao + " (Resp: " + nomeResp + ")";
  const docFinal = tipoConta === "Pessoa Física" ? "WhatsApp: " + whatsFmt : "CNPJ: " + empresa.cnpj + " • WhatsApp: " + whatsFmt;

  if (sb && userLogado) {
    await sb.from("perfis").update({ nome: nomeFinal, whatsapp: whatsFmt, endereco: endFinal }).eq("id", userLogado.id);
  }

  const { data: pedido, error } = await sb.from("pedidos").insert({
    user_id: userLogado.id,
    cliente_nome: nomeFinal,
    cliente_email: userLogado.email,
    cliente_documento: docFinal,
    cliente_endereco: endFinal,
    itens: carrinho,
    valor_total: Math.round(total * 100) / 100,
    data_agendada: dt,
    horario_agendado: hr,
    status_pagamento: "AGUARDANDO_ASAAS"
  }).select().single();

  if (error) return alert("Erro ao registrar pedido: " + error.message);

  try {
    const { data: fnData } = await sb.functions.invoke("criar-cobranca-asaas", {
      body: { pedido_id: pedido.id, nome: pedido.cliente_nome, email: pedido.cliente_email, valor: Math.round(total * 100) / 100 }
    });
    if (fnData?.invoiceUrl) {
      carrinho = new Array(); localStorage.setItem("herbo_carrinho", "");
      window.location.href = fnData.invoiceUrl;
      return;
    }
  } catch (e) {}

  carrinho = new Array(); localStorage.setItem("herbo_carrinho", "");
  alert("✅ Pedido e horário (" + dt + " às " + hr + ") registrados com sucesso!");
  location.reload();
};

window.fecharCarrinho = () => document.getElementById("drawer-bg").classList.remove("open");

document.getElementById("sel-regiao").style.display = "none";
document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
renderCats();
atualizarBarraLocal();
renderServicos();
initAuth();