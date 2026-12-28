let regiao = "padrao", tipoConta = "Pessoa Física", catAtual = "Mais agendados", buscaTexto = "", userLogado = null, sb = null;
let dadosCep = JSON.parse(localStorage.getItem("herbo_cep_pf") || "null");
let empresa = JSON.parse(localStorage.getItem("herbo_empresa") || "null");
let carrinho = JSON.parse(localStorage.getItem("herbo_carrinho") || "[]");
let cupomAtivo = null;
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
const CATS = ["Mais agendados", "Todos", "Sofás e Estofados", "Colchões e Cama", "Cadeiras e Poltronas", "Tapetes e Carpetes", "Corporativo", "Automotivo e Frota", "Itens Especiais"];

const DESC_MODELOS = {
  "Sofá Retrátil": "O sofá retrátil é um modelo que permite aumentar o espaço do assento para esticar as pernas ou recolher parte do assento de acordo com necessidade de cada pessoa e espaço.",
  "Sofá Comum": "Sofá fixo tradicional de 2, 3 ou mais lugares, com assentos e encostos fixos ou almofadas soltas.",
  "Sofá de Canto": "Sofá em formato de L ou modular de canto, ideal para salas amplas.",
  "Sofá com Chaise": "Sofá com prolongamento fixo em um dos lados para descanso das pernas.",
  "Sofá-Cama": "Sofá articulado que se transforma em cama, higienizado na estrutura externa e interna."
};

const INFO_FREQ = {
  "Única vez": [
    "✓ Sem desconto",
    "✓ Agendamento sem recorrência",
    "✓ Melhores profissionais do mercado",
    "✓ Cancelamento gratuito até 24hrs do agendamento"
  ],
  "Semestral": [
    "✓ Você ganha 15% de desconto",
    "✓ 1ª renovação: Ganhe 17,5% de desconto",
    "✓ 2ª renovação: Ganhe 20% de desconto",
    "✓ Cancelamento gratuito até 24hrs antes do agendamento"
  ],
  "Anual": [
    "✓ Você ganha 10% de desconto",
    "✓ Manutenção anual programada",
    "✓ Melhores profissionais do mercado",
    "✓ Cancelamento gratuito até 24hrs antes do agendamento"
  ]
};

const AVALIACOES_SERVICO = [
  { nome: "Patrícia", dist: "200m de você", serv: "Limpeza de Sofá + 3 serviços", txt: "Foi muito atencioso e dedicado no trabalho." },
  { nome: "Patrícia M.", dist: "2,1km de você", serv: "Limpeza de Sofá + 1 serviço", txt: "Foram atenciosos e realizaram o serviço com muito cuidado." },
  { nome: "Hélio", dist: "700m de você", serv: "Limpeza de Sofá", txt: "Excelente atendimento, sofá ficou novo." },
  { nome: "Jéssica", dist: "837m de você", serv: "Limpeza de Sofá", txt: "Meu sofá estava precisando muito da lavagem! O profissional fez um trabalho incrível." },
  { nome: "Simone", dist: "998m de você", serv: "Limpeza de Sofá", txt: "Pontuais e super caprichosos, recomendo!" }
];

const SERVICOS = [
  { id:"limp-sofa", tipoCfg:"sofa", top:true, cat:"Sofás e Estofados", nome:"Sofá", tituloCard:"Limpeza de Sofá Retrátil", desc:"Tecnologia de ponta e extração a vácuo para remover sujeiras, ácaros e odores sem danificar o tecido. Resultado: estofado limpo, renovado e seco em poucas horas.", tempo:"1h 30min", precoLimp:338.60, precoImp:424.90, img:"midia/real/studio-sofa-retratil.jpg" },
  { id:"limp-colchao", tipoCfg:"colchao", top:true, cat:"Colchões e Cama", nome:"Colchão", tituloCard:"Limpeza de Colchão (Solteiro, Padrão, Queen e King)", desc:"Extração profunda e sanitização frente e verso eliminando ácaros, fungos e manchas.", tempo:"1h", precoLimp:137.8125, precoImp:318.90, img:"midia/real/studio-colchao.png" },
  { id:"limp-travesseiro", tipoCfg:"travesseiro", top:true, cat:"Colchões e Cama", nome:"Travesseiro", tituloCard:"Limpeza de Travesseiro (por unidade)", desc:"Higienização profunda e sanitização antiácaros para travesseiros de pluma, viscoelástico ou fibra.", tempo:"15 min", precoLimp:14.90, precoImp:22.40, img:"midia/real/almofadas.jpg" },
  { id:"limp-cadeira", tipoCfg:"cadeira", top:true, cat:"Cadeiras e Poltronas", nome:"Cadeira Estofada", tituloCard:"Limpeza de Cadeira Estofada", desc:"Higienização completa de cadeiras estofadas (Assento e Encosto ou Só Assento).", tempo:"20 min", precoLimp:54.85, precoImp:74.90, img:"midia/real/studio-cadeira.jpg" },
  { id:"limp-persiana", tipoCfg:"padrao", top:true, cat:"Tapetes e Carpetes", nome:"Persiana (por folha)", tituloCard:"Limpeza de Persiana (por folha)", desc:"Higienização técnica e remoção de ácaros em persianas rolô, romana, vertical ou horizontal (valor por folha).", tempo:"40 min", precoLimp:114.75, precoImp:144.80, img:"midia/real/Persiana.jpg" },
  { id:"limp-poltrona", tipoCfg:"padrao", top:true, cat:"Cadeiras e Poltronas", nome:"Poltrona", tituloCard:"Limpeza de Poltrona", desc:"Poltronas fixas, decorativas ou reclináveis (valor por unidade).", tempo:"40 min", precoLimp:168.75, precoImp:228.90, img:"midia/real/studio-poltrona-reclinavel.jpg" },
  { id:"limp-tapete", tipoCfg:"tapete", top:true, cat:"Tapetes e Carpetes", nome:"Tapete", tituloCard:"Limpeza de Tapete", desc:"Limpeza técnica de tapetes de fibras naturais, sintéticas ou pelo alto.", tempo:"45 min", precoLimp:198.65, precoImp:258.85, img:"midia/real/studio-tapete.png" },
  { id:"limp-carpete", tipoCfg:"carpete", top:true, cat:"Tapetes e Carpetes", nome:"Carpete (por m²)", tituloCard:"Limpeza de Carpete (por m²)", desc:"Higienização profunda e extração a vácuo para carpetes residenciais e comerciais no local.", tempo:"1h", precoLimp:34.41, precoImp:54.90, img:"midia/real/carpete.jpg" },
  { id:"limp-ar", tipoCfg:"padrao", top:true, cat:"Itens Especiais", nome:"Ar Condicionado", tituloCard:"Limpeza de Ar Condicionado", desc:"Higienização técnica de filtros, serpentina e bandeja.", tempo:"1h", precoLimp:188.90, precoImp:188.90, img:"midia/real/studio-ar.png" },
  { id:"limp-auto", tipoCfg:"padrao", top:true, cat:"Automotivo e Frota", nome:"Automóvel", tituloCard:"Limpeza de Automóvel", desc:"Higienização profunda de bancos e interior de veículos.", tempo:"2h 30min", precoLimp:318.90, precoImp:398.90, img:"midia/real/veículos.jpg" },
  { id:"corp-esc", tipoCfg:"padrao", top:true, cat:"Corporativo", nome:"Escritório / CNPJ", tituloCard:"Higienização Corporativa (Escritório / CNPJ)", desc:"Cadeiras ergonômicas, poltronas de recepção e estofados empresariais.", tempo:"2h", precoLimp:298.90, precoImp:388.90, img:"midia/real/Ambiente corporativo.jpg" },
  { id:"limp-aeronave", tipoCfg:"padrao", top:false, cat:"Automotivo e Frota", nome:"Aeronaves / Jatos", tituloCard:"Higienização de Aeronaves e Helicópteros", desc:"Limpeza técnica especializada e blindagem de poltronas em couro ou tecido para aviação executiva.", tempo:"3h", precoLimp:889.85, precoImp:1149.85, img:"midia/real/aeronaves.jpg" },
  { id:"limp-onibus", tipoCfg:"onibus", top:true, cat:"Automotivo e Frota", nome:"Ônibus", tituloCard:"Higienização e Impermeabilização de Ônibus", desc:"Limpeza profunda e impermeabilização de poltronas e interiores de micro-ônibus, fretamento e ônibus rodoviários.", tempo:"3h 30min", precoLimp:489.90, precoImp:649.90, img:"midia/real/Onibus.jpg" },
  { id:"limp-teatro", tipoCfg:"padrao", top:false, cat:"Corporativo", nome:"Poltrona de Teatro", tituloCard:"Limpeza de Poltronas de Teatro (por assento)", desc:"Higienização profunda de poltronas estofadas de teatro e auditório.", tempo:"15 min", precoLimp:48.90, precoImp:64.90, img:"midia/real/teatro e cinema.jpg" },
  { id:"limp-cinema", tipoCfg:"padrao", top:false, cat:"Corporativo", nome:"Poltrona de Cinema", tituloCard:"Limpeza de Poltronas de Cinema (por assento)", desc:"Extração profunda e remoção de odores em salas de cinema.", tempo:"15 min", precoLimp:48.90, precoImp:64.90, img:"midia/real/sala de cinema.jpg" },
  { id:"limp-cortina", tipoCfg:"cortina", top:true, cat:"Tapetes e Carpetes", nome:"Cortina (por m²)", tituloCard:"Limpeza de Cortina (por m²)", desc:"Higienização e revitalização de cortinas de tecido, voil ou blackout.", tempo:"50 min", precoLimp:84.90, precoImp:104.90, img:"midia/real/cortinas..jpg" },
  { id:"limp-box", tipoCfg:"padrao", top:false, cat:"Colchões e Cama", nome:"Base Box", tituloCard:"Limpeza de Base Box", desc:"Higienização externa de base box solteiro, casal ou queen.", tempo:"40 min", precoLimp:148.90, precoImp:198.90, img:"midia/real/base-box.jpg" },
  { id:"limp-cabec", tipoCfg:"padrao", top:false, cat:"Colchões e Cama", nome:"Cabeceira Estofada", tituloCard:"Limpeza de Cabeceira Estofada", desc:"Limpeza profunda de cabeceiras em tecido, linho ou suede.", tempo:"50 min", precoLimp:178.90, precoImp:238.90, img:"midia/real/cabeceira.jpg" },
  { id:"limp-canto", tipoCfg:"sofa", top:false, cat:"Sofás e Estofados", nome:"Canto Alemão", tituloCard:"Limpeza de Canto Alemão", desc:"Higienização completa de assentos e encostos sob medida.", tempo:"1h 30min", precoLimp:278.90, precoImp:368.90, img:"midia/real/canto alemão.jpg" },
  { id:"limp-recam", tipoCfg:"padrao", top:false, cat:"Sofás e Estofados", nome:"Récamier / Divã", tituloCard:"Limpeza de Récamier / Divã", desc:"Limpeza profunda de récamier, divã ou calçadeira estofada.", tempo:"40 min", precoLimp:158.90, precoImp:218.90, img:"midia/real/recaimer.jpg" },
  { id:"limp-puff", tipoCfg:"puff", top:false, cat:"Sofás e Estofados", nome:"Puff", tituloCard:"Limpeza de Puff", desc:"Puff decorativo pequeno, médio ou baú.", tempo:"30 min", precoLimp:84.90, precoImp:118.90, img:"midia/real/pufe.jpg" },
  { id:"limp-almofadas", tipoCfg:"padrao", top:false, cat:"Sofás e Estofados", nome:"Almofadas (por unidade)", tituloCard:"Limpeza de Almofadas Estofadas", desc:"Higienização profunda e impermeabilização de almofadas decorativas ou de encosto.", tempo:"20 min", precoLimp:34.90, precoImp:48.90, img:"midia/real/almofadas.jpg" },
  { id:"limp-chaise", tipoCfg:"sofa", top:false, cat:"Sofás e Estofados", nome:"Sofá com Chaise", tituloCard:"Limpeza de Sofá com Chaise", desc:"Higienização completa de sofás em L ou com chaise prolongada.", tempo:"1h 40min", precoLimp:358.90, precoImp:448.75, img:"midia/real/sofá com chaise.jpg" },
  { id:"limp-bebe", tipoCfg:"padrao", top:false, cat:"Itens Especiais", nome:"Bebê Conforto / Carrinho", tituloCard:"Limpeza de Bebê Conforto / Carrinho", desc:"Sanitização hipoalergênica segura para bebês.", tempo:"40 min", precoLimp:118.80, precoImp:168.90, img:"midia/real/bebe-conforto.jpg" }
];

const norm = s => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const podeVerPreco = () => userLogado && (tipoConta === "Pessoa Física" ? !!dadosCep : !!empresa);
const formatBRL = v => (Math.round(v * 100) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

async function initAuth() {
  if (!window.supabase || !window.HERBO_CFG) return;
  sb = window.supabase.createClient(window.HERBO_CFG.url, window.HERBO_CFG.key);
  const { data: { user } } = await sb.auth.getUser();
  userLogado = user;
  const authArea = document.getElementById("auth-area");
  if (user && authArea) { const btnPedTop = document.createElement("button"); btnPedTop.className = "btn-outline"; btnPedTop.textContent = "📦 Meus Pedidos"; btnPedTop.onclick = () => abrirMeusPedidos(); authArea.appendChild(btnPedTop);
    authArea.textContent = "";
    if (user.email.toLowerCase() === window.HERBO_CFG.admin.toLowerCase()) {
      const a = document.createElement("a"); a.href = "admin.html"; a.className = "btn-green"; a.textContent = "👑 Painel Admin"; authArea.appendChild(a);
    }
    const b = document.createElement("button"); b.className = "btn-outline"; b.textContent = "👤 " + user.email.split("@").shift() + " (Sair)"; b.onclick = sairGoogle; authArea.appendChild(b);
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
    if (dadosCep) { const ehAbcSalvo = CIDADES_ABC.some(c => norm(dadosCep.end).includes(c)); dadosCep.nobre = !ehAbcSalvo; } if (dadosCep) { const ehAbcSalvo = CIDADES_ABC.some(c => norm(dadosCep.end).includes(c)); dadosCep.nobre = !ehAbcSalvo; } regiao = dadosCep?.nobre ? "nobre" : "padrao";
    tit.textContent = "📍 Pessoa Física — Local de atendimento:";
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

async function buscarCepViaCep(cepLimpo) {
  const r = await fetch(["https:/","viacep.com.br","ws",cepLimpo,"json",""].join("/"));
  const d = await r.json();
  if (d.erro) return null;
  const cidNorm = norm(d.localidade); const ehAbc = CIDADES_ABC.some(c => cidNorm.includes(c));
  const isNobre = !ehAbc;
  regiao = isNobre ? "nobre" : "padrao";
  dadosCep = { cep: cepLimpo, end: d.logradouro + " - " + d.bairro + ", " + d.localidade + "/" + d.uf, nobre: isNobre };
  localStorage.setItem("herbo_cep_pf", JSON.stringify(dadosCep));
  if (userLogado && sb) await sb.from("perfis").update({ endereco: dadosCep.end, tipo_conta: "Pessoa Física" }).eq("id", userLogado.id);
  atualizarBarraLocal();
  renderServicos();
  return dadosCep;
}

window.validarCepPF = async () => {
  const c = document.getElementById("cep-pf").value.replace(/\D/g, "");
  const st = document.getElementById("cep-st");
  if (c.length !== 8) { st.textContent = "Digite um CEP válido com 8 números."; return; }
  st.textContent = "Consultando CEP...";
  const res = await buscarCepViaCep(c);
  if (!res) st.textContent = "CEP não encontrado.";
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
  const filtrados = SERVICOS.filter(s => {
    const matchCat = catAtual === "Todos" || (catAtual === "Mais agendados" ? s.top : s.cat === catAtual);
    const matchBusca = !buscaTexto || norm(s.tituloCard).includes(buscaTexto) || norm(s.desc).includes(buscaTexto);
    return matchCat && matchBusca;
  });

  filtrados.forEach(s => {
    const card = document.createElement("div"); card.className = "card"; card.style.cssText = "cursor:pointer;overflow:hidden;";
    card.onclick = () => abrirConfiguradorServico(s);

    const imgWrap = document.createElement("div");
    imgWrap.style.cssText = "width:100%;height:220px;background:#050505;overflow:hidden;display:flex;align-items:center;justify-content:center;";
    const img = document.createElement("img");
    img.src = s.img;
    img.alt = s.tituloCard;
    img.style.cssText = s.id === "limp-cadeira"
      ? "width:100%;height:100%;object-fit:contain;transform:scale(1.24);transform-origin:center 62%;"
      : "width:100%;height:100%;object-fit:contain;padding:4px;";
    imgWrap.appendChild(img);
    const body = document.createElement("div"); body.className = "card-body";
    const tit = document.createElement("div"); tit.className = "card-title"; tit.textContent = s.tituloCard + " ⭐ 5";
    const desc = document.createElement("div"); desc.className = "card-desc"; desc.textContent = s.desc;
    const tm = document.createElement("div"); tm.className = "card-time"; tm.textContent = "🕒 Duração estimada: " + s.tempo;
    body.append(tit, desc, tm);

    const btnVer = document.createElement("button");
    btnVer.className = "btn-green";
    btnVer.style.width = "100%";
    btnVer.textContent = "Ver valores e personalizar →";
    body.appendChild(btnVer);

    card.append(imgWrap, body);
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

function pedirCepNoModal(aoConfirmar) {
  if (!userLogado) {
    alert("Faça login com sua conta Google para visualizar os preços da sua região.");
    loginGoogle();
    return;
  }
  if (tipoConta === "Empresas" && !empresa) {
    document.getElementById("hc-modal-bg").style.display = "none";
    window.scrollTo({ top: 0, behavior: "smooth" });
    alert("Informe o CNPJ da empresa no topo da página para liberar os valores.");
    return;
  }

  const overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:998;display:flex;align-items:center;justify-content:center;padding:16px;";

  const popup = document.createElement("div");
  popup.style.cssText = "background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);border-radius:18px;max-width:410px;width:100%;padding:24px;box-shadow:0 20px 50px rgba(0,0,0,.3);text-align:left;";

  const h3 = document.createElement("h3");
  h3.style.cssText = "font-size:1.25rem;color:#f5f5f7;margin-bottom:6px;";
  h3.textContent = "Primeira vez por aqui?";

  const sub = document.createElement("p");
  sub.style.cssText = "font-size:.86rem;color:#a1a1aa;margin-bottom:16px;line-height:1.4;";
  sub.textContent = "Insira seu CEP para visualizar os preços compatíveis com sua região.";

  const lbl = document.createElement("label");
  lbl.style.cssText = "display:block;font-size:.78rem;font-weight:700;color:#d4d4d8;margin-bottom:6px;";
  lbl.textContent = "Informe seu CEP*";

  const inp = document.createElement("input");
  inp.type = "text";
  inp.placeholder = "00000-000";
  inp.maxLength = 9;
  inp.style.cssText = "width:100%;padding:12px 14px;border:1.5px solid #cbd9d0;border-radius:10px;font-size:1rem;outline:none;margin-bottom:10px;";

  const stMsg = document.createElement("div");
  stMsg.style.cssText = "font-size:.82rem;font-weight:700;color:#e5c158;min-height:18px;margin-bottom:10px;";

  const btnConf = document.createElement("button");
  btnConf.className = "btn-green";
  btnConf.style.cssText = "width:100%;padding:12px;font-size:.95rem;margin-bottom:12px;";
  btnConf.textContent = "Confirmar CEP e Ver Preços";

  const lockNote = document.createElement("div");
  lockNote.style.cssText = "text-align:center;font-size:.78rem;color:#a1a1aa;";
  lockNote.textContent = "🔒 Seus dados estão seguros com a gente";

  inp.oninput = async e => {
    let v = e.target.value.replace(/\D/g, "").slice(0, 8);
    e.target.value = v.length > 5 ? v.slice(0, 5) + "-" + v.slice(5) : v;
    if (v.length === 8) {
      stMsg.textContent = "Consultando CEP...";
      const ok = await buscarCepViaCep(v);
      if (ok) { overlay.remove(); aoConfirmar(); }
      else stMsg.textContent = "CEP não encontrado. Verifique os números.";
    }
  };

  btnConf.onclick = async () => {
    const v = inp.value.replace(/\D/g, "");
    if (v.length !== 8) { stMsg.textContent = "Digite os 8 números do CEP."; return; }
    stMsg.textContent = "Consultando CEP...";
    const ok = await buscarCepViaCep(v);
    if (ok) { overlay.remove(); aoConfirmar(); }
    else stMsg.textContent = "CEP não encontrado.";
  };

  overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
  popup.append(h3, sub, lbl, inp, stMsg, btnConf, lockNote);
  overlay.appendChild(popup);
  document.body.appendChild(overlay);
  setTimeout(() => inp.focus(), 50);
}

window.abrirConfiguradorServico = (s) => {
  const bg = garantirModal();
  bg.textContent = "";
  bg.style.display = "flex";

  const box = document.createElement("div");
  box.style.cssText = "background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);border-radius:18px;max-width:480px;width:100%;max-height:92vh;overflow-y:auto;padding:22px;position:relative;box-shadow:0 20px 50px rgba(0,0,0,.25);";

  const topBar = document.createElement("div");
  topBar.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;";
  const backLink = document.createElement("button");
  backLink.textContent = "←";
  backLink.style.cssText = "background:none;border:none;font-size:1.2rem;font-weight:700;cursor:pointer;color:#e5c158;margin-right:8px;";
  backLink.onclick = () => abrirDetalhesServico(s);
  const title = document.createElement("h3");
  title.style.cssText = "font-size:1.25rem;color:#f5f5f7;margin:0;flex:1;";
  title.textContent = s.nome;
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "✕";
  closeBtn.style.cssText = "background:none;border:none;font-size:1.25rem;font-weight:700;cursor:pointer;color:#a1a1aa;";
  closeBtn.onclick = () => { bg.style.display = "none"; };
  topBar.append(backLink, title, closeBtn);

  const rating = document.createElement("div");
  rating.style.cssText = "font-size:.82rem;color:#e5c158;font-weight:700;margin-bottom:16px;";
  rating.textContent = "20965 avaliações ⭐ 5";
  box.append(topBar, rating);

  const cfg = {
    lugares: 4,
    modelo: "Sofá Retrátil",
    material: "Tecido",
    colchaoTam: "Solteiro",
    cadeiraTipo: "Assento e Encosto", tapeteLargura: 2.00, tapeteComprimento: 1.50, tapeteModelo: "Comum", carpeteLargura: 3.00, carpeteComprimento: 4.00, carpeteModelo: "Residencial / Comum", cortinaLargura: 2.00, cortinaComprimento: 2.50, cortinaModelo: "Tecido / Voil", puffTam: "Pequeno", travesseiroTam: "Pequeno", onibusTipo: "Micro-ônibus / Van",
    frequencia: "Única vez",
    tipoServico: "Limpeza",
    limpezaPet: false,
    qtd: 1
  };

  function criarPills(titulo, opcoes, getter, setter, extraEl) {
    const wrap = document.createElement("div");
    wrap.style.marginBottom = "16px";
    const lbl = document.createElement("strong");
    lbl.style.cssText = "display:block;font-size:.88rem;color:#f5f5f7;margin-bottom:10px;";
    lbl.textContent = titulo;
    const row = document.createElement("div");
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;";

    function render() {
      row.textContent = "";
      opcoes.forEach(op => {
        const ativo = getter() === op;
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = op;
        const isNum = typeof op === "number";
        b.style.cssText = isNum
          ? (ativo ? "width:34px;height:34px;border-radius:999px;border:1.5px solid #2b2b2b;background:#2b2b2b;color:#fff;font-weight:700;font-size:.82rem;cursor:pointer;" : "width:34px;height:34px;border-radius:999px;border:1px solid #d0d7d3;background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);color:#d4d4d8;font-weight:600;font-size:.82rem;cursor:pointer;")
          : (ativo ? "padding:7px 14px;border-radius:999px;border:1.5px solid #2b2b2b;background:#2b2b2b;color:#fff;font-weight:700;font-size:.82rem;cursor:pointer;" : "padding:7px 14px;border-radius:999px;border:1px solid #d0d7d3;background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);color:#d4d4d8;font-weight:600;font-size:.82rem;cursor:pointer;");
        b.onclick = () => { setter(op); render(); if (extraEl) extraEl(); atualizarPrecoBtn(); };
        row.appendChild(b);
      });
    }
    render();
    wrap.append(lbl, row);
    box.appendChild(wrap);
  }

  if (s.tipoCfg === "sofa") {
    const listaLug = Array.from({ length: 11 }, (_, idx) => idx + 2);
    criarPills("Qual o número de pessoas sentadas?", listaLug, () => cfg.lugares, v => cfg.lugares = v);

    const legenda = document.createElement("div");
    legenda.style.cssText = "display:flex;align-items:center;gap:12px;margin:-6px 0 16px;font-size:.78rem;color:#a1a1aa;line-height:1.35;";
    const miniImg = document.createElement("img");
    miniImg.src = s.img;
    miniImg.style.cssText = "width:64px;height:48px;object-fit:cover;border-radius:8px;flex-shrink:0;";
    const legTxt = document.createElement("div");
    legTxt.textContent = "Quantas pessoas cabem sentadas no seu sofá? Cada pessoa adulta sentada equivale a aproximadamente 60 cm.";
    legenda.append(miniImg, legTxt);
    box.appendChild(legenda);

    const descMod = document.createElement("p");
    descMod.style.cssText = "font-size:.78rem;color:#a1a1aa;line-height:1.4;margin:-6px 0 16px;";
    descMod.textContent = DESC_MODELOS[cfg.modelo];

    criarPills("Qual o modelo?", ["Sofá Retrátil", "Sofá Comum", "Sofá de Canto", "Sofá com Chaise", "Sofá-Cama"], () => cfg.modelo, v => cfg.modelo = v, () => { descMod.textContent = DESC_MODELOS[cfg.modelo]; });
    box.appendChild(descMod);

    criarPills("Qual o material?", ["Tecido", "Couro"], () => cfg.material, v => cfg.material = v);
  } else if (s.tipoCfg === "colchao") {
    criarPills("Qual o tamanho do colchão?", ["Solteiro", "Padrão", "Queen", "King"], () => cfg.colchaoTam, v => cfg.colchaoTam = v);
  } else if (s.tipoCfg === "cadeira") {
    criarPills("Qual o estofamento da cadeira?", ["Assento e Encosto", "Só Assento"], () => cfg.cadeiraTipo, v => cfg.cadeiraTipo = v);
    criarPills("Qual o material?", ["Tecido", "Couro"], () => cfg.material, v => cfg.material = v);
  } else if (s.tipoCfg === "tapete") {
    function criarInputMetragem(titulo, valInicial, onChangeFn) {
      const wrap = document.createElement("div");
      wrap.style.marginBottom = "14px";
      const lbl = document.createElement("strong");
      lbl.style.cssText = "display:block;font-size:.88rem;color:#f5f5f7;margin-bottom:8px;";
      lbl.textContent = titulo;
      const inp = document.createElement("input");
      inp.type = "number";
      inp.step = "0.05";
      inp.min = "0.1";
      inp.placeholder = "0,00";
      inp.value = valInicial.toFixed(2);
      inp.style.cssText = "width:100%;padding:9px 14px;border-radius:999px;border:1px solid rgba(212,175,55,0.3);background:#1a1a20;color:#f5f5f7;font-size:.88rem;box-sizing:border-box;outline:none;";
      inp.oninput = () => {
        onChangeFn(parseFloat(inp.value) || 0);
        atualizarResumoM2();
        atualizarPrecoBtn();
      };
      wrap.append(lbl, inp);
      box.appendChild(wrap);
    }

    const resumoM2 = document.createElement("div");
    resumoM2.style.cssText = "font-size:.8rem;color:#e5c158;font-weight:600;margin:-6px 0 16px;";
    function atualizarResumoM2() {
      const area = (cfg.tapeteLargura || 0) * (cfg.tapeteComprimento || 0);
      resumoM2.textContent = "Área total calculada: " + area.toFixed(2).replace(".", ",") + " m²";
    }

    criarInputMetragem("Qual a largura (m)?", cfg.tapeteLargura, v => cfg.tapeteLargura = v);
    criarInputMetragem("Qual o comprimento (m)?", cfg.tapeteComprimento, v => cfg.tapeteComprimento = v);
    atualizarResumoM2();
    box.appendChild(resumoM2);

    const descTapete = document.createElement("p");
    descTapete.style.cssText = "font-size:.78rem;color:#a1a1aa;line-height:1.4;margin:-6px 0 16px;";
    const textosTapete = {
      "Comum": "O tapete é limpo na parte superior, no local, sem recolhimento. Não trabalhamos com tapetes de sisal, persas ou com pelos de animais. Outros modelos são avaliados pelo profissional.",
      "Outro modelo (Avaliação)": "Outros modelos passam por avaliação técnica do profissional no local antes da execução."
    };
    descTapete.textContent = textosTapete[cfg.tapeteModelo] || textosTapete["Comum"];
    criarPills("Qual o modelo?", ["Comum", "Outro modelo (Avaliação)"], () => cfg.tapeteModelo, v => cfg.tapeteModelo = v, () => {
      descTapete.textContent = textosTapete[cfg.tapeteModelo] || "";
    });
    box.appendChild(descTapete);
  } else if (s.tipoCfg === "carpete" || s.tipoCfg === "cortina") {
    const isCarpete = s.tipoCfg === "carpete";
    function criarInputAreaCC(titulo, valInicial, onChangeFn) {
      const wrap = document.createElement("div");
      wrap.style.marginBottom = "14px";
      const lbl = document.createElement("strong");
      lbl.style.cssText = "display:block;font-size:.88rem;color:#f5f5f7;margin-bottom:8px;";
      lbl.textContent = titulo;
      const inp = document.createElement("input");
      inp.type = "number";
      inp.step = "0.05";
      inp.min = "0.1";
      inp.placeholder = "0,00";
      inp.value = valInicial.toFixed(2);
      inp.style.cssText = "width:100%;padding:9px 14px;border-radius:999px;border:1px solid rgba(212,175,55,0.3);background:#1a1a20;color:#f5f5f7;font-size:.88rem;box-sizing:border-box;outline:none;";
      inp.oninput = () => {
        onChangeFn(parseFloat(inp.value) || 0);
        atualizarResumoCC();
        atualizarPrecoBtn();
      };
      wrap.append(lbl, inp);
      box.appendChild(wrap);
    }

    const resumoCC = document.createElement("div");
    resumoCC.style.cssText = "font-size:.8rem;color:#e5c158;font-weight:600;margin:-6px 0 16px;";
    function atualizarResumoCC() {
      const l = isCarpete ? cfg.carpeteLargura : cfg.cortinaLargura;
      const c = isCarpete ? cfg.carpeteComprimento : cfg.cortinaComprimento;
      const area = (l || 0) * (c || 0);
      resumoCC.textContent = "Área total calculada: " + area.toFixed(2).replace(".", ",") + " m²";
    }

    criarInputAreaCC("Qual a largura (m)?", isCarpete ? cfg.carpeteLargura : cfg.cortinaLargura, v => {
      if (isCarpete) cfg.carpeteLargura = v; else cfg.cortinaLargura = v;
    });
    criarInputAreaCC(isCarpete ? "Qual o comprimento (m)?" : "Qual a altura / comprimento (m)?", isCarpete ? cfg.carpeteComprimento : cfg.cortinaComprimento, v => {
      if (isCarpete) cfg.carpeteComprimento = v; else cfg.cortinaComprimento = v;
    });
    atualizarResumoCC();
    box.appendChild(resumoCC);

    if (isCarpete) {
      criarPills("Qual o tipo de carpete?", ["Residencial / Comum", "Comercial / Corporativo"], () => cfg.carpeteModelo, v => cfg.carpeteModelo = v);
    } else {
      criarPills("Qual o tecido da cortina?", ["Tecido / Voil", "Blackout / Linho"], () => cfg.cortinaModelo, v => cfg.cortinaModelo = v);
    }
  } else if (s.tipoCfg === "puff") {
    criarPills("Qual o tamanho?", ["Pequeno", "Médio", "Grande"], () => cfg.puffTam, v => cfg.puffTam = v);
  } else if (s.tipoCfg === "travesseiro") {
    criarPills("Qual o tamanho?", ["Pequeno", "Médio", "Grande"], () => cfg.travesseiroTam, v => cfg.travesseiroTam = v);
  } else if (s.tipoCfg === "onibus") {
    criarPills("Qual o porte do veículo?", ["Micro-ônibus / Van", "Ônibus Urbano / Fretamento", "Ônibus Rodoviário / Executivo"], () => cfg.onibusTipo, v => cfg.onibusTipo = v);
  }

  const freqWrap = document.createElement("div");
  freqWrap.style.marginBottom = "16px";
  const freqTit = document.createElement("strong");
  freqTit.style.cssText = "display:block;font-size:.88rem;color:#f5f5f7;margin-bottom:8px;";
  freqTit.textContent = "Você quer realizar o serviço com qual frequência?";

  const freqCard = document.createElement("div");
  freqCard.style.cssText = "background:#1a1a20;border:1px solid rgba(212,175,55,0.22);border-radius:14px;padding:12px;";
  const freqBtns = document.createElement("div");
  freqBtns.style.cssText = "display:flex;gap:8px;margin-bottom:10px;";
  const freqBullets = document.createElement("div");
  freqBullets.style.cssText = "display:flex;flex-direction:column;gap:5px;font-size:.78rem;color:#d4d4d8;";

  function renderFreq() {
    freqBtns.textContent = "";
    ["Única vez", "Semestral", "Anual"].forEach(f => {
      const ativo = cfg.frequencia === f;
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = f;
      b.style.cssText = ativo
        ? "padding:6px 14px;border-radius:999px;border:1.5px solid #2b2b2b;background:#2b2b2b;color:#fff;font-weight:700;font-size:.8rem;cursor:pointer;"
        : "padding:6px 14px;border-radius:999px;border:1px solid #d0d7d3;background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);color:#d4d4d8;font-weight:600;font-size:.8rem;cursor:pointer;";
      b.onclick = () => { cfg.frequencia = f; renderFreq(); atualizarPrecoBtn(); };
      freqBtns.appendChild(b);
    });
    freqBullets.textContent = "";
    INFO_FREQ[cfg.frequencia].forEach(txt => {
      const line = document.createElement("div");
      line.textContent = txt;
      freqBullets.appendChild(line);
    });
  }
  renderFreq();
  freqCard.append(freqBtns, freqBullets);
  freqWrap.append(freqTit, freqCard);
  box.appendChild(freqWrap);

  const servWrap = document.createElement("div");
  servWrap.style.marginBottom = "16px";
  const servTit = document.createElement("strong");
  servTit.style.cssText = "display:block;font-size:.88rem;color:#f5f5f7;margin-bottom:8px;";
  servTit.textContent = "Quais serviços você quer realizar?";
  servWrap.appendChild(servTit);

  ["Limpeza e Impermeabilização", "Limpeza", "Impermeabilização"].forEach(opt => {
    const lbl = document.createElement("label");
    lbl.style.cssText = "display:flex;align-items:center;gap:10px;padding:6px 0;font-size:.86rem;color:#d4d4d8;cursor:pointer;";
    const rad = document.createElement("input");
    rad.type = "radio";
    rad.name = "hc-tipo-serv";
    rad.checked = cfg.tipoServico === opt;
    rad.style.accentColor = "#1ea861";
    rad.onchange = () => { cfg.tipoServico = opt; atualizarPrecoBtn(); };
    const sp = document.createElement("span");
    sp.textContent = opt;
    lbl.append(rad, sp);
    servWrap.appendChild(lbl);
  });
  box.appendChild(servWrap);

  const addWrap = document.createElement("div");
  addWrap.style.marginBottom = "18px";
  const addTit = document.createElement("strong");
  addTit.style.cssText = "display:block;font-size:.88rem;color:#f5f5f7;margin-bottom:8px;";
  addTit.textContent = "Quais serviços adicionais você quer contratar?";
  const petLbl = document.createElement("label");
  petLbl.style.cssText = "display:flex;align-items:center;gap:10px;font-size:.86rem;color:#d4d4d8;cursor:pointer;";
  const petChk = document.createElement("input");
  petChk.type = "checkbox";
  petChk.style.accentColor = "#1ea861";
  petChk.onchange = e => { cfg.limpezaPet = e.target.checked; atualizarPrecoBtn(); };
  const petTxt = document.createElement("span");
  petTxt.textContent = "Limpeza Pet (+ R$ 83,00)";
  petLbl.append(petChk, petTxt);
  addWrap.append(addTit, petLbl);
  box.appendChild(addWrap);

  function calcularUnitariosSP() {
    let baseLimp = s.precoLimp;
    let baseImp = s.precoImp;

    if (s.tipoCfg === "sofa") {
      const fatorLugares = 1 + (cfg.lugares - 2) * 0.11;
      baseLimp = s.precoLimp * fatorLugares;
      baseImp = s.precoImp * fatorLugares;
      if (cfg.modelo === "Sofá Comum") { baseLimp *= 0.90; baseImp *= 0.90; }
      if (cfg.modelo === "Sofá de Canto") { baseLimp *= 1.15; baseImp *= 1.15; }
      if (cfg.modelo === "Sofá com Chaise") { baseLimp *= 1.10; baseImp *= 1.10; }
      if (cfg.material === "Couro") { baseLimp += 40; baseImp += 40; }
    } else if (s.tipoCfg === "colchao") {
      const multColchao = { "Solteiro": 1.0, "Padrão": 1.25, "Queen": 1.50, "King": 1.75 };
      const m = multColchao[cfg.colchaoTam] || 1.0;
      baseLimp = s.precoLimp * m;
      baseImp = s.precoImp * m;
    } else if (s.tipoCfg === "travesseiro") {
      const multTrav = { "Pequeno": 1.0, "Médio": 1.25, "Grande": 1.50 };
      const m = multTrav[cfg.travesseiroTam] || 1.0;
      baseLimp = s.precoLimp * m;
      baseImp = s.precoImp * m;
    } else if (s.tipoCfg === "onibus") {
      const multOnibus = { "Micro-ônibus / Van": 1.0, "Ônibus Urbano / Fretamento": 1.45, "Ônibus Rodoviário / Executivo": 1.80 };
      const m = multOnibus[cfg.onibusTipo] || 1.0;
      baseLimp = s.precoLimp * m;
      baseImp = s.precoImp * m;
    } else if (s.tipoCfg === "cadeira") {
      baseLimp = cfg.cadeiraTipo === "Só Assento" ? 39.00 : 55.00;
      baseImp = cfg.cadeiraTipo === "Só Assento" ? 55.00 : 75.00;
    } else if (s.tipoCfg === "tapete") {
      const area = Math.max(1, (cfg.tapeteLargura || 0) * (cfg.tapeteComprimento || 0));
      const multModelo = cfg.tapeteModelo === "Persa / Importado" ? 1.4 : (cfg.tapeteModelo === "Peludo / Shaggy" ? 1.25 : 1.0);
      const valorM2Limp = 34.41;
      const valorM2Imp = 64.90;
      baseLimp = area * valorM2Limp * multModelo;
      baseImp = area * valorM2Imp * multModelo;
    } else if (s.tipoCfg === "carpete") {
      const area = Math.max(1, (cfg.carpeteLargura || 0) * (cfg.carpeteComprimento || 0));
      const mult = cfg.carpeteModelo === "Comercial / Corporativo" ? 1.15 : 1.0;
      baseLimp = area * 34.41 * mult;
      baseImp = area * 54.90 * mult;
    } else if (s.tipoCfg === "cortina") {
      const area = Math.max(1, (cfg.cortinaLargura || 0) * (cfg.cortinaComprimento || 0));
      const mult = cfg.cortinaModelo === "Blackout / Linho" ? 1.25 : 1.0;
      baseLimp = area * 44.90 * mult;
      baseImp = area * 64.90 * mult;
    } else if (s.tipoCfg === "puff") {
      const multPuff = { "Pequeno": 1.0, "Médio": 1.25, "Grande": 1.50 };
      const m = multPuff[cfg.puffTam] || 1.0;
      baseLimp = s.precoLimp * m;
      baseImp = s.precoImp * m;
    } else if (s.tipoCfg === "travesseiro") {
      const multTrav = { "Pequeno": 1.0, "Médio": 1.25, "Grande": 1.50 };
      const m = multTrav[cfg.travesseiroTam] || 1.0;
      baseLimp = s.precoLimp * m;
      baseImp = s.precoImp * m;
    } else if (s.tipoCfg === "onibus") {
      const multOnibus = { "Micro-ônibus / Van": 1.0, "Ônibus Urbano / Fretamento": 1.45, "Ônibus Rodoviário / Executivo": 1.80 };
      const m = multOnibus[cfg.onibusTipo] || 1.0;
      baseLimp = s.precoLimp * m;
      baseImp = s.precoImp * m;
    }

    

    const descFreq = cfg.frequencia === "Semestral" ? 0.85 : (cfg.frequencia === "Anual" ? 0.90 : 1.0);
    return {
      limp: Math.round((baseLimp * descFreq * FATORES[regiao] + (cfg.limpezaPet ? 83.00 : 0)) * 100) / 100,
      imp: Math.round(baseImp * descFreq * FATORES[regiao] * 100) / 100
    };
  }

  const foot = document.createElement("div");
  foot.style.cssText = "display:flex;gap:12px;align-items:center;border-top:1px solid #e6efe9;padding-top:14px;";
  const qBox = document.createElement("div");
  qBox.className = "qty";
  const bMenos = document.createElement("button"); bMenos.textContent = "-";
  const spQtd = document.createElement("span"); spQtd.textContent = "1";
  const bMais = document.createElement("button"); bMais.textContent = "+";
  bMenos.onclick = () => { cfg.qtd = Math.max(1, cfg.qtd - 1); spQtd.textContent = cfg.qtd; atualizarPrecoBtn(); };
  bMais.onclick = () => { cfg.qtd += 1; spQtd.textContent = cfg.qtd; atualizarPrecoBtn(); };
  qBox.append(bMenos, spQtd, bMais);

  const btnAdd = document.createElement("button");
  btnAdd.className = "btn-green";
  btnAdd.style.cssText = "flex:1;padding:12px;font-size:.98rem;border-radius:999px;";

  function atualizarPrecoBtn() {
    if (!podeVerPreco()) {
      btnAdd.textContent = "Adicionar";
      return;
    }
    const u = calcularUnitariosSP();
    let tot = 0;
    if (cfg.tipoServico === "Limpeza") tot = u.limp * cfg.qtd;
    else if (cfg.tipoServico === "Impermeabilização") tot = u.imp * cfg.qtd;
    else tot = (u.limp + u.imp) * cfg.qtd;
    btnAdd.textContent = "Adicionar • " + formatBRL(tot);
  }

  function adicionarItensNoCarrinho() {
    const u = calcularUnitariosSP();
    let subDet = "";
    if (s.tipoCfg === "sofa") subDet = "Material: " + cfg.material + " | Tipo: " + cfg.modelo + " | Tamanho: " + cfg.lugares + " lugares";
    else if (s.tipoCfg === "colchao") subDet = "Tamanho: " + cfg.colchaoTam;
    else if (s.tipoCfg === "cadeira") subDet = "Tipo: " + cfg.cadeiraTipo + " | Material: " + cfg.material; else if (s.tipoCfg === "tapete") subDet = "Medidas: " + cfg.tapeteLargura.toFixed(2).replace(".", ",") + "m x " + cfg.tapeteComprimento.toFixed(2).replace(".", ",") + "m (" + (cfg.tapeteLargura * cfg.tapeteComprimento).toFixed(2).replace(".", ",") + " m²) | Modelo: " + cfg.tapeteModelo; else if (s.tipoCfg === "carpete") subDet = "Medidas: " + cfg.carpeteLargura.toFixed(2).replace(".", ",") + "m x " + cfg.carpeteComprimento.toFixed(2).replace(".", ",") + "m (" + (cfg.carpeteLargura * cfg.carpeteComprimento).toFixed(2).replace(".", ",") + " m²) | Tipo: " + cfg.carpeteModelo; else if (s.tipoCfg === "cortina") subDet = "Medidas: " + cfg.cortinaLargura.toFixed(2).replace(".", ",") + "m x " + cfg.cortinaComprimento.toFixed(2).replace(".", ",") + "m (" + (cfg.cortinaLargura * cfg.cortinaComprimento).toFixed(2).replace(".", ",") + " m²) | Tecido: " + cfg.cortinaModelo; else if (s.tipoCfg === "puff") subDet = "Tamanho: " + cfg.puffTam; else if (s.tipoCfg === "travesseiro") subDet = "Tamanho: " + cfg.travesseiroTam; else if (s.tipoCfg === "onibus") subDet = "Veículo: " + cfg.onibusTipo;
    if (cfg.limpezaPet) subDet += (subDet ? " | " : "") + "+ Limpeza Pet";

    if (cfg.tipoServico === "Limpeza" || cfg.tipoServico === "Limpeza e Impermeabilização") {
      carrinho.push({ id: s.id + "-limp-" + Date.now(), nome: "Limpeza de " + s.nome, detalhe: subDet, recorrencia: cfg.frequencia, img: s.img, preco: u.limp, qtd: cfg.qtd, regiao });
    }
    if (cfg.tipoServico === "Impermeabilização" || cfg.tipoServico === "Limpeza e Impermeabilização") {
      carrinho.push({ id: s.id + "-imp-" + Date.now(), nome: "Impermeabilização de " + s.nome, detalhe: subDet, recorrencia: cfg.frequencia, img: s.img, preco: u.imp, qtd: cfg.qtd, regiao });
    }

    localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho));
    document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
const btnCartTop = document.getElementById("cart-count")?.closest("button");
if (btnCartTop && !document.getElementById("btn-meus-ped")) {
  const bPed = document.createElement("button");
  bPed.id = "btn-meus-ped";
  bPed.className = "btn-outline";
  bPed.style.marginLeft = "6px";
  bPed.textContent = "📦 Meus Pedidos";
  bPed.onclick = () => abrirMeusPedidos();
  btnCartTop.parentNode.insertBefore(bPed, btnCartTop.nextSibling);
}
    bg.style.display = "none";
    abrirCarrinho();
  }

  btnAdd.onclick = () => {
    if (!userLogado) {
      const overlay = document.createElement("div");
      overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;";
      const card = document.createElement("div");
      card.style.cssText = "background:#ffffff;color:#18181b;border-radius:18px;max-width:420px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.4);position:relative;";
      card.innerHTML = `
        <button type="button" id="fechar-aviso-google" style="position:absolute;top:14px;right:16px;background:none;border:none;font-size:1.2rem;cursor:pointer;color:#71717a;">✕</button>
        <h3 style="margin:0 0 8px;font-size:1.35rem;font-weight:700;color:#18181b;text-align:left;">Primeira vez por aqui?</h3>
        <p style="margin:0 0 18px;font-size:.92rem;color:#52525b;text-align:left;line-height:1.45;">Conecte-se com sua conta Google para visualizar os preços compatíveis com a sua região e finalizar seu agendamento.</p>
        <button type="button" id="btn-conectar-google-modal" style="width:100%;padding:12px 16px;border-radius:10px;border:1px solid #d4d4d8;background:#fff;color:#18181b;font-weight:700;font-size:.95rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:16px;">
          <img src="https://gstatic.com" width="20" height="20" alt="Google">
          Continuar com o Google
        </button>
        <div style="font-size:.78rem;color:#71717a;">🔒 Seus dados estão seguros com a gente</div>
      `;
      overlay.appendChild(card);
      document.body.appendChild(overlay);
      document.getElementById("fechar-aviso-google").onclick = () => overlay.remove();
      document.getElementById("btn-conectar-google-modal").onclick = () => {
        overlay.remove();
        window.loginGoogle();
      };
      return;
    }
    if (!podeVerPreco()) {
      pedirCepNoModal(() => adicionarItensNoCarrinho());
    } else {
      adicionarItensNoCarrinho();
    }
  };

  atualizarPrecoBtn();
  foot.append(qBox, btnAdd);
  box.appendChild(foot);
  bg.appendChild(box);
};

window.abrirCarrinho = async () => {
  const list = document.getElementById("cart-items"), liberado = podeVerPreco();
  list.textContent = "";
  let tot = 0;

  const locCard = document.createElement("div");
  locCard.style.cssText = "border:1px solid rgba(212,175,55,0.25);border-radius:12px;padding:10px 12px;background:#1a1a20;margin-bottom:6px;font-size:.84rem;";
  const locTop = document.createElement("div");
  locTop.style.cssText = "font-weight:700;color:#f5f5f7;";
  locTop.textContent = "📍 " + (tipoConta === "Pessoa Física" ? (dadosCep?.cep || "Informe o CEP") : (empresa?.cnpj || "Informe o CNPJ"));
  const locSub = document.createElement("div");
  locSub.style.cssText = "color:#e5c158;font-size:.78rem;margin-top:2px;";
  locSub.textContent = tipoConta === "Pessoa Física" ? (dadosCep?.end || "Adicionar endereço") : (empresa?.end || "Consultar CNPJ");
  locCard.append(locTop, locSub);
  list.appendChild(locCard);

  if (carrinho.length === 0) {
    const p = document.createElement("p"); p.style.cssText = "text-align:center;color:#a1a1aa;margin-top:30px;"; p.textContent = "Carrinho vazio."; list.appendChild(p);
  } else {
    carrinho.forEach((it, i) => {
      tot += it.preco * it.qtd;
      const card = document.createElement("div");
      card.style.cssText = "border:1px solid #e2ede6;border-radius:14px;padding:12px;background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);";

      const top = document.createElement("div");
      top.style.cssText = "display:flex;gap:10px;align-items:flex-start;";
      const im = document.createElement("img");
      im.src = it.img || "midia/real/studio-sofa-retratil.jpg";
      im.style.cssText = "width:54px;height:54px;object-fit:cover;border-radius:10px;background:#0b0b0b;flex-shrink:0;";

      const mid = document.createElement("div");
      mid.style.flex = "1";
      const nm = document.createElement("strong");
      nm.style.cssText = "display:block;color:#e5c158;font-size:.92rem;";
      nm.textContent = it.nome;
      const dt = document.createElement("div");
      dt.style.cssText = "font-size:.76rem;color:#a1a1aa;line-height:1.35;margin-top:2px;";
      dt.textContent = it.detalhe || "";
      mid.append(nm, dt);

      const del = document.createElement("button");
      del.textContent = "🗑️";
      del.style.cssText = "background:none;border:none;cursor:pointer;font-size:1rem;";
      del.onclick = () => { carrinho.splice(i, 1); localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho)); document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
const btnCartTop = document.getElementById("cart-count")?.closest("button");
if (btnCartTop && !document.getElementById("btn-meus-ped")) {
  const bPed = document.createElement("button");
  bPed.id = "btn-meus-ped";
  bPed.className = "btn-outline";
  bPed.style.marginLeft = "6px";
  bPed.textContent = "📦 Meus Pedidos";
  bPed.onclick = () => abrirMeusPedidos();
  btnCartTop.parentNode.insertBefore(bPed, btnCartTop.nextSibling);
} abrirCarrinho(); };
      top.append(im, mid, del);

      const recRow = document.createElement("div");
      recRow.style.cssText = "display:flex;align-items:center;gap:8px;margin:10px 0;padding:8px 0;border-top:1px solid #f0f5f2;border-bottom:1px solid #f0f5f2;font-size:.8rem;";
      const recLbl = document.createElement("strong");
      recLbl.textContent = "Recorrência";
      const recBadge = document.createElement("span");
      recBadge.style.cssText = "background:#22c55e;color:#fff;padding:3px 10px;border-radius:999px;font-weight:700;font-size:.75rem;";
      recBadge.textContent = it.recorrencia || "Única vez";
      recRow.append(recLbl, recBadge);

      const bot = document.createElement("div");
      bot.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
      const qCtl = document.createElement("div");
      qCtl.className = "qty";
      const bm = document.createElement("button"); bm.textContent = "-";
      const qs = document.createElement("span"); qs.textContent = it.qtd;
      const bp = document.createElement("button"); bp.textContent = "+";
      bm.onclick = () => { if (it.qtd > 1) { it.qtd--; localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho)); document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
const btnCartTop = document.getElementById("cart-count")?.closest("button");
if (btnCartTop && !document.getElementById("btn-meus-ped")) {
  const bPed = document.createElement("button");
  bPed.id = "btn-meus-ped";
  bPed.className = "btn-outline";
  bPed.style.marginLeft = "6px";
  bPed.textContent = "📦 Meus Pedidos";
  bPed.onclick = () => abrirMeusPedidos();
  btnCartTop.parentNode.insertBefore(bPed, btnCartTop.nextSibling);
} abrirCarrinho(); } };
      bp.onclick = () => { it.qtd++; localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho)); document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
const btnCartTop = document.getElementById("cart-count")?.closest("button");
if (btnCartTop && !document.getElementById("btn-meus-ped")) {
  const bPed = document.createElement("button");
  bPed.id = "btn-meus-ped";
  bPed.className = "btn-outline";
  bPed.style.marginLeft = "6px";
  bPed.textContent = "📦 Meus Pedidos";
  bPed.onclick = () => abrirMeusPedidos();
  btnCartTop.parentNode.insertBefore(bPed, btnCartTop.nextSibling);
} abrirCarrinho(); };
      qCtl.append(bm, qs, bp);

      const val = document.createElement("strong");
      val.style.cssText = "font-size:.98rem;color:#f5f5f7;";
      val.textContent = liberado ? formatBRL(it.preco * it.qtd) : "🔒 Oculto";
      bot.append(qCtl, val);

      card.append(top, recRow, bot);
      list.appendChild(card);
    });

    const moreBtn = document.createElement("button");
    moreBtn.textContent = "+ Adicionar mais itens";
    moreBtn.style.cssText = "width:100%;padding:10px;border:1.5px solid #22c55e;background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);color:#e5c158;border-radius:999px;font-weight:700;font-size:.86rem;cursor:pointer;";
    moreBtn.onclick = fecharCarrinho;
    list.appendChild(moreBtn);

    const cupRow = document.createElement("div");
    cupRow.style.cssText = "display:flex;gap:8px;align-items:center;border:1px solid #cce3d5;border-radius:999px;padding:6px 12px;background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);";
    const cupInp = document.createElement("input");
    cupInp.placeholder = "🎟️ Cupom de desconto (ex: HERBO10)";
    cupInp.value = cupomAtivo || "";
    cupInp.style.cssText = "flex:1;border:none;outline:none;font-size:.82rem;background:transparent;";
    const cupBtn = document.createElement("button");
    cupBtn.textContent = cupomAtivo ? "✓ Aplicado" : "Aplicar";
    cupBtn.style.cssText = "background:none;border:none;color:#e5c158;font-weight:700;font-size:.82rem;cursor:pointer;";
    cupBtn.onclick = () => {
      const cod = cupInp.value.trim().toUpperCase();
      if (cod === "HERBO10" || cod === "PRIMEIRA10") { cupomAtivo = cod; abrirCarrinho(); }
      else alert("Cupom inválido. Use HERBO10 para 10% de desconto.");
    };
    cupRow.append(cupInp, cupBtn);
    list.appendChild(cupRow);

    const bannerUrg = document.createElement("div");
    bannerUrg.style.cssText = "background:#ffedd5;color:#9a3412;border-radius:8px;padding:7px 10px;text-align:center;font-size:.78rem;font-weight:700;";
    bannerUrg.textContent = "🔥 Horários disponíveis a partir de amanhã!";
    list.appendChild(bannerUrg);

    const agWrap = document.createElement("div");
    agWrap.id = "hc-agenda-step";
    agWrap.style.cssText = "display:none;background:#f4faf6;border:1px solid #cbe0d3;border-radius:12px;padding:12px;";
    const amanha = new Date(Date.now() + 86400000).toISOString().split("T").shift();
    const agTit = document.createElement("strong"); agTit.style.cssText = "color:#e5c158;font-size:.88rem;display:block;margin-bottom:8px;"; agTit.textContent = "📅 Escolha Data e Horário (Seg a Dom • Comercial e Noturno):";
    const dtInp = document.createElement("input"); dtInp.type = "date"; dtInp.id = "ag-data"; dtInp.className = "cnpj-inp"; dtInp.style.cssText = "width:100%;margin-bottom:8px;"; dtInp.min = amanha; dtInp.value = amanha; dtInp.onchange = carregarHorariosLivres;
    const hrSel = document.createElement("select"); hrSel.id = "ag-hora"; hrSel.className = "cnpj-inp"; hrSel.style.cssText = "width:100%;margin-bottom:8px;";
    const cpfInp = document.createElement("input"); cpfInp.type = "text"; cpfInp.id = "ag-cpf"; cpfInp.className = "cnpj-inp"; cpfInp.style.cssText = "width:100%;margin-bottom:8px;"; cpfInp.placeholder = "🪪 CPF (11 dígitos) ou CNPJ para Pagamento"; cpfInp.maxLength = 14; const nmInp = document.createElement("input"); nmInp.type = "text"; nmInp.id = "ag-nome"; nmInp.className = "cnpj-inp"; nmInp.style.cssText = "width:100%;margin-bottom:8px;"; nmInp.placeholder = "👤 Nome Completo do Responsável (Obrigatório)"; nmInp.required = true;
    nmInp.value = tipoConta === "Pessoa Física" ? (userLogado?.user_metadata?.full_name || "") : "";
    const cpInp = document.createElement("input"); cpInp.type = "text"; cpInp.id = "ag-comp"; cpInp.className = "cnpj-inp"; cpInp.style.cssText = "width:100%;margin-bottom:8px;"; cpInp.placeholder = "🏠 Número / Bloco / Apartamento";
    const waInp = document.createElement("input"); waInp.type = "tel"; waInp.id = "ag-whats"; waInp.className = "cnpj-inp"; waInp.style.width = "100%"; waInp.placeholder = "📱 WhatsApp com DDD (Obrigatório)"; waInp.maxLength = 15; waInp.required = true;
    waInp.oninput = e => {
      let v = e.target.value.replace(/\D/g, "").slice(0, 11);
      if (v.length > 6) e.target.value = "(" + v.slice(0,2) + ") " + v.slice(2,7) + "-" + v.slice(7);
      else if (v.length > 2) e.target.value = "(" + v.slice(0,2) + ") " + v.slice(2);
      else e.target.value = v;
    };
    agWrap.append(agTit, dtInp, hrSel, nmInp, cpfInp, cpInp, waInp);
    list.appendChild(agWrap);
  }

  const subtotalDesc = cupomAtivo ? Math.round(tot * 0.90 * 100) / 100 : tot;
    const VALOR_MINIMO = 250.00;
    const taxaServico = (carrinho.length > 0 && subtotalDesc < VALOR_MINIMO)
      ? Math.round((VALOR_MINIMO - subtotalDesc) * 100) / 100
      : 0;
    const totalFinal = Math.round((subtotalDesc + taxaServico) * 100) / 100;
    const parcela12x = Math.round(((totalFinal * 1.1949) / 12) * 100) / 100;
    const progressoPct = Math.min(100, (subtotalDesc / VALOR_MINIMO) * 100);

    if (carrinho.length > 0 && liberado) {
      const txBox = document.createElement("div");
      txBox.style.cssText = "background:#141418;border:1px solid rgba(212,175,55,0.3);color:#f5f5f7;border-radius:12px;padding:12px;font-size:.84rem;";

      const barraHtml = taxaServico > 0
        ? `<div style="margin-bottom:10px;">
             <div style="font-size:.8rem;color:#e5e7eb;margin-bottom:5px;">Adicione mais <strong style="color:#22c55e;">${formatBRL(taxaServico)}</strong> para taxa GRÁTIS</div>
             <div style="width:100%;height:5px;background:#27272a;border-radius:99px;overflow:hidden;">
               <div style="width:${progressoPct}%;height:100%;background:#22c55e;transition:width .3s;"></div>
             </div>
           </div>`
        : "";

      txBox.innerHTML = `
        ${barraHtml}
        <div style="display:flex;justify-content:space-between;margin-bottom:5px;color:#d4d4d8;">
          <span>Subtotal</span>
          <span>${formatBRL(subtotalDesc)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;color:#d4d4d8;">
          <span>Taxa de serviço</span>
          <span style="${taxaServico === 0 ? 'color:#22c55e;font-weight:700;' : ''}">${taxaServico > 0 ? formatBRL(taxaServico) : 'Grátis'}</span>
        </div>
      `;
      list.appendChild(txBox);
    }
    const cartTotEl = document.getElementById("cart-total");
    if (cartTotEl) {
      cartTotEl.innerHTML = liberado
        ? `<div style="text-align:right;line-height:1.25;">
             <div style="font-weight:700;">12x de ${formatBRL(parcela12x)}</div>
             <div style="font-size:.76rem;color:#a1a1aa;font-weight:400;">${formatBRL(totalFinal)} à vista</div>
           </div>`
        : "🔒 Oculto";
    }
  const act = document.getElementById("cart-action"); act.textContent = "";
  if (carrinho.length > 0) {
    const go = document.createElement("button"); go.className = "btn-green"; go.style.cssText = "width:100%;padding:13px;border-radius:999px;font-size:.98rem;";
    if (!liberado) {
      go.textContent = "Informe seu CEP para continuar";
      go.onclick = () => pedirCepNoModal(() => abrirCarrinho());
    } else {
      go.textContent = "Ver disponibilidade";
      go.onclick = () => {
        const step = document.getElementById("hc-agenda-step");
        if (step && step.style.display === "none") {
          step.style.display = "block";
          carregarHorariosLivres();
          go.textContent = "💳 Pagar Agora e Confirmar Agenda →";

          if (!document.getElementById("btn-pagar-depois")) {
            const btnDepois = document.createElement("button");
            btnDepois.id = "btn-pagar-depois";
            btnDepois.type = "button";
            btnDepois.style.cssText = "width:100%;padding:12px;border-radius:999px;font-size:.92rem;font-weight:700;margin-top:8px;background:#18181b;color:#e5c158;border:1.5px solid #e5c158;cursor:pointer;";
            btnDepois.textContent = "🤝 Pagar Após a Finalização do Serviço";
            btnDepois.onclick = () => finalizarPedidoPosServico(totalFinal);
            act.appendChild(btnDepois);
          }

          step.scrollIntoView({ behavior: "smooth" });
        } else {
          finalizarPedidoAsaas(totalFinal);
        }
      };
    }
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

window.dispararConversaoCompra = (pedidoId, valor) => {
  try {
    if (!pedidoId) return;
    const chave = "gads_conv_" + pedidoId;
    if (localStorage.getItem(chave)) return;
    if (typeof window.gtag === "function") {
      window.gtag("event", "conversion", {
        send_to: "AW-18627323342/CfQLCLXT6dQdEM7LmbJF",
        value: Number(valor) || 1.0,
        currency: "BRL",
        transaction_id: String(pedidoId)
      });
      localStorage.setItem(chave, "1");
    }
  } catch (e) { console.warn("Erro tag conversao:", e); }
};

window.finalizarPedidoPosServico = async (total) => { if (!userLogado) { alert("Por favor, faça login com sua conta Google no topo da página antes de confirmar o agendamento."); return; }
  const dt = document.getElementById("ag-data")?.value;
  const hr = document.getElementById("ag-hora")?.value;
  const nomeResp = (document.getElementById("ag-nome")?.value || "").trim();
  const comp = (document.getElementById("ag-comp")?.value || "").trim();
  const whatsRaw = (document.getElementById("ag-whats")?.value || "").replace(/\D/g, "");
  const whatsFmt = document.getElementById("ag-whats")?.value || "";
  const cpfCnpjLimpo = (document.getElementById("ag-cpf")?.value || "").replace(/\D/g, "");

  if (!dt || !hr) return alert("Selecione a data e o horário desejado.");
  if (nomeResp.length < 3) { document.getElementById("ag-nome")?.focus(); return alert("Por favor, informe o seu Nome Completo antes de concluir."); }
  if (whatsRaw.length < 10) { document.getElementById("ag-whats")?.focus(); return alert("Por favor, informe um número de WhatsApp válido com DDD antes de concluir."); }

  const endFinal = (tipoConta === "Pessoa Física" ? dadosCep.end : empresa.end) + (comp ? " • " + comp : "") + " | WhatsApp: " + whatsFmt;
  const nomeFinal = tipoConta === "Pessoa Física" ? nomeResp : empresa.razao + " (Resp: " + nomeResp + ")";
  const docFinal = (cpfCnpjLimpo ? cpfCnpjLimpo + " • " : "") + (tipoConta === "Pessoa Física" ? "WhatsApp: " + whatsFmt : "CNPJ: " + empresa.cnpj + " • WhatsApp: " + whatsFmt);

  const btnDepois = document.getElementById("btn-pagar-depois");
  if (btnDepois) { btnDepois.disabled = true; btnDepois.textContent = "Confirmando agendamento..."; }

  try {
    if (sb && userLogado) {
      await sb.from("perfis").update({ nome: nomeFinal, whatsapp: whatsFmt, endereco: endFinal }).eq("id", userLogado.id);
    }

    const sub = carrinho.reduce((a, b) => a + (b.preco * b.qtd), 0);
    const subDesc = cupomAtivo ? Math.round(sub * 0.90 * 100) / 100 : sub;
    const tx = Math.round((total - subDesc) * 100) / 100;
    const itensFinal = tx > 0
      ? [...carrinho, { id: "taxa-servico", nome: "Taxa de Serviço", detalhe: "Complemento pedido mínimo R$ 250,00", qtd: 1, preco: tx }]
      : [...carrinho];

    const { data: pedido, error } = await sb.from("pedidos").insert({
      user_id: userLogado?.id || null,
      cliente_nome: nomeFinal,
      cliente_email: userLogado?.email || "",
      cliente_documento: "[PAGAR APÓS O SERVIÇO] " + docFinal,
      cliente_endereco: endFinal,
      itens: itensFinal,
      valor_total: total,
      data_agendada: dt,
      horario_agendado: hr,
      status_pagamento: "AGUARDANDO_ASAAS"
    }).select().single();

    if (error) throw error;

    if (pedido?.id && typeof window.dispararConversaoCompra === "function") {
      window.dispararConversaoCompra(pedido.id, total);
    }

    carrinho = [];
    localStorage.removeItem("herbo_carrinho");
    if (document.getElementById("cart-count")) document.getElementById("cart-count").textContent = "0";

    alert("✅ Agendamento confirmado com sucesso!\n\nData: " + dt + " às " + hr + "\nForma de pagamento: Após a finalização do serviço (" + formatBRL(total) + ").\nNossa equipe entrará em contato pelo WhatsApp.");
    fecharCarrinho();
  } catch (err) {
    console.error("Erro ao agendar:", err);
    alert("Erro: " + (err?.message || JSON.stringify(err)));
    if (btnDepois) { btnDepois.disabled = false; btnDepois.textContent = "🤝 Pagar Após a Finalização do Serviço"; }
  }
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

  const cpfCnpjLimpo = (document.getElementById("ag-cpf")?.value || "").replace(/\D/g, "");
    if (cpfCnpjLimpo.length !== 11 && cpfCnpjLimpo.length !== 14) {
      document.getElementById("ag-cpf")?.focus();
      return alert("Por favor, informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido para gerar o pagamento.");
    }

    const btnPagar = document.querySelector("#cart-action .btn-green");
    if (btnPagar) { btnPagar.disabled = true; btnPagar.textContent = "Gerando cobrança Asaas..."; }

    const { data: pedido, error } = await sb.from("pedidos").insert({
      user_id: userLogado.id,
      cliente_nome: nomeFinal,
      cliente_email: userLogado.email,
      cliente_documento: cpfCnpjLimpo + " • " + docFinal,
      cliente_endereco: endFinal,
      itens: (Math.round(total * 100) / 100) > carrinho.reduce((a, b) => a + (b.preco * b.qtd), 0) && !cupomAtivo
        ? [...carrinho, { id: "taxa-deslocamento", nome: "Taxa de Deslocamento", detalhe: "Pedidos abaixo de R$ 120,00", qtd: 1, preco: 55 }]
        : (cupomAtivo && Math.round(total * 100) / 100 >= 55 && Math.round((carrinho.reduce((a, b) => a + (b.preco * b.qtd), 0) * 0.90) * 100) / 100 < 120
          ? [...carrinho, { id: "taxa-deslocamento", nome: "Taxa de Deslocamento", detalhe: "Pedidos abaixo de R$ 120,00", qtd: 1, preco: 55 }]
          : carrinho),
      valor_total: Math.round(total * 100) / 100,
      data_agendada: dt,
      horario_agendado: hr,
      status_pagamento: "AGUARDANDO_ASAAS"
    }).select().single();

    if (error) {
      if (btnPagar) { btnPagar.disabled = false; btnPagar.textContent = "Pagar Agora (Asaas) e Confirmar Agenda →"; }
      return alert("Erro ao registrar pedido: " + error.message);
    }

    const { data: fnData, error: fnErr } = await sb.functions.invoke("criar-cobranca-asaas", {
      body: {
        pedido_id: pedido.id,
        nome: pedido.cliente_nome,
        email: pedido.cliente_email,
        valor: Math.round(total * 100) / 100,
        cpfCnpj: cpfCnpjLimpo
      }
    });

    if (fnData?.invoiceUrl) {
      carrinho = new Array();
      localStorage.setItem("herbo_carrinho", "");
      window.dispararConversaoCompra(pedido.id, Math.round(total * 100) / 100); alert("✅ Pedido registrado! Clique em OK para ir automaticamente para a página de pagamento.");
      window.location.href = fnData.invoiceUrl;
      return;
    }

    if (btnPagar) { btnPagar.disabled = false; btnPagar.textContent = "Pagar Agora (Asaas) e Confirmar Agenda →"; }
    alert("⚠️ Não foi possível gerar o link de pagamento no Asaas: " + (fnData?.error || fnErr?.message || "Verifique a chave de API do Asaas no Supabase."));
};

window.fecharCarrinho = () => document.getElementById("drawer-bg").classList.remove("open");

document.getElementById("sel-regiao").style.display = "none"; const btnPj = document.getElementById("btn-pj"); if (btnPj && !document.getElementById("link-qs")) { const aQs = document.createElement("a"); aQs.id = "link-qs"; aQs.href = "quem-somos.html"; aQs.className = "btn-outline"; aQs.style.cssText = "text-decoration:none;margin-left:6px;"; aQs.textContent = "🌿 Quem Somos"; btnPj.parentNode.appendChild(aQs); const aBa = document.createElement("a"); aBa.id = "link-ba"; aBa.href = "antes-e-depois.html"; aBa.className = "btn-outline"; aBa.style.cssText = "text-decoration:none;margin-left:6px;"; aBa.textContent = "✨ Antes e Depois"; btnPj.parentNode.appendChild(aBa);
  const bTc = document.createElement("button");
  bTc.id = "btn-trabalhe";
  bTc.className = "btn-outline";
  bTc.style.marginLeft = "6px";
  bTc.textContent = "💼 Trabalhe Conosco";
  bTc.onclick = () => abrirTrabalheConosco();
  btnPj.parentNode.appendChild(bTc);
  const bTkt = document.createElement("button");
  bTkt.id = "btn-consultar-tkt";
  bTkt.className = "btn-outline";
  bTkt.style.marginLeft = "6px";
  bTkt.textContent = "🎫 Consultar Ticket";
  bTkt.onclick = () => abrirConsultaTicket();
  btnPj.parentNode.appendChild(bTkt);
  if (!document.getElementById("btn-agendar-wpp")) {
    const bWpp = document.createElement("button");
    bWpp.id = "btn-agendar-wpp";
    bWpp.type = "button";
    bWpp.style.marginLeft = "6px";
    bWpp.style.backgroundColor = "#25D366";
    bWpp.style.color = "#ffffff";
    bWpp.style.border = "1px solid #1ebe5d";
    bWpp.style.borderRadius = "9999px";
    bWpp.style.padding = "8px 16px";
    bWpp.style.fontWeight = "700";
    bWpp.style.fontSize = "13px";
    bWpp.style.cursor = "pointer";
    bWpp.textContent = "💬 Agendar pelo WhatsApp (Pagar após o serviço)";
    bWpp.onclick = () => {
      const msg = encodeURIComponent("Olá! Gostaria de agendar um serviço e realizar o pagamento após a finalização.");
      window.open("https://wa.me" + msg, "_blank", "noopener,noreferrer");
    };
    btnPj.parentNode.appendChild(bWpp);
  } }
document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
const btnCartTop = document.getElementById("cart-count")?.closest("button");
if (btnCartTop && !document.getElementById("btn-meus-ped")) {
  const bPed = document.createElement("button");
  bPed.id = "btn-meus-ped";
  bPed.className = "btn-outline";
  bPed.style.marginLeft = "6px";
  bPed.textContent = "📦 Meus Pedidos";
  bPed.onclick = () => abrirMeusPedidos();
  btnCartTop.parentNode.insertBefore(bPed, btnCartTop.nextSibling);
}
renderCats();
atualizarBarraLocal();
renderServicos();
initAuth();

window.abrirMeusPedidos = async () => {
  if (!sb || !userLogado) return loginGoogle();
  const bg = garantirModal();
  bg.textContent = "";
  bg.style.display = "flex";
  const box = document.createElement("div");
  box.style.cssText = "background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);border-radius:18px;max-width:680px;width:100%;max-height:90vh;overflow-y:auto;padding:24px;position:relative;box-shadow:0 20px 50px rgba(0,0,0,.28);";
  const top = document.createElement("div");
  top.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e6efe9;padding-bottom:12px;margin-bottom:16px;";
  const tit = document.createElement("h3");
  tit.style.cssText = "font-size:1.25rem;color:#f5f5f7;margin:0;";
  tit.textContent = "📦 Meus Pedidos e Agendamentos";
  const close = document.createElement("button");
  close.textContent = "✕";
  close.style.cssText = "background:#f1f7f3;border:none;border-radius:999px;width:32px;height:32px;font-weight:800;cursor:pointer;color:#e5c158;";
  close.onclick = () => { bg.style.display = "none"; };
  top.append(tit, close);
  box.appendChild(top);
  const body = document.createElement("div");
  body.style.cssText = "display:flex;flex-direction:column;gap:12px;";
  body.textContent = "Buscando seus pedidos...";
  box.appendChild(body);
  bg.appendChild(box);

  const { data: pedidos, error } = await sb.rpc("buscar_meus_pedidos");
  body.textContent = "";
  if (error || !pedidos || pedidos.length === 0) {
    const vazio = document.createElement("p");
    vazio.style.cssText = "text-align:center;color:#a1a1aa;padding:24px 0;";
    vazio.textContent = "Você ainda não possui pedidos registrados nesta conta.";
    body.appendChild(vazio);
    return;
  }

  pedidos.forEach(p => {
    const numPedido = "#HC-" + String(p.id).replace(/-/g, "").slice(0, 6).toUpperCase();
    const card = document.createElement("div");
    card.style.cssText = "border:1px solid rgba(212,175,55,0.25);border-radius:14px;padding:14px;background:#1a1a20;";
    const head = document.createElement("div");
    head.style.cssText = "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;";
    const numSpan = document.createElement("strong");
    numSpan.style.cssText = "font-size:.95rem;color:#f5f5f7;";
    numSpan.textContent = "Pedido " + numPedido;
    const badge = document.createElement("span");
    const pago = p.status_pagamento === "PAGO" || p.status_pagamento === "CONFIRMED";
    badge.style.cssText = pago ? "background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;font-size:.76rem;font-weight:800;" : "background:#fef3c7;color:#92400e;padding:4px 10px;border-radius:999px;font-size:.76rem;font-weight:800;";
    badge.textContent = pago ? "✅ Pagamento Confirmado" : "⏳ Aguardando Pagamento";
    head.append(numSpan, badge);
    if (pago) { window.dispararConversaoCompra(p.id, p.valor_total);
      const codTicket = p.ticket_numero || ("TKT-" + String(p.id).replace(/-/g, "").slice(0, 6).toUpperCase());
      const tktBox = document.createElement("div");
      tktBox.style.cssText = "background:#ecfdf5;border:1.5px dashed #16a34a;border-radius:10px;padding:8px 12px;margin:8px 0;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;";
      const tktTxt = document.createElement("strong");
      tktTxt.style.cssText = "color:#15803d;font-size:.9rem;";
      tktTxt.textContent = "🎫 Ticket de Acompanhamento: #" + codTicket;
      const btnCopy = document.createElement("button");
      btnCopy.textContent = "📋 Copiar Ticket";
      btnCopy.style.cssText = "background:#16a34a;color:#fff;border:none;border-radius:999px;padding:4px 12px;font-size:.76rem;font-weight:700;cursor:pointer;";
      btnCopy.onclick = () => { navigator.clipboard?.writeText("#" + codTicket); btnCopy.textContent = "✓ Copiado!"; setTimeout(() => btnCopy.textContent = "📋 Copiar Ticket", 2000); };
      tktBox.append(tktTxt, btnCopy);
      card.appendChild(tktBox);

      const etapas = [
        { k: "CONFIRMADO", tit: "1. Agendamento Confirmado" },
        { k: "ESCALADO", tit: "2. Equipe Escalada" },
        { k: "A_CAMINHO", tit: "3. Técnico a Caminho" },
        { k: "CONCLUIDO", tit: "4. Serviço Concluído" }
      ];
      const atualIdx = Math.max(0, etapas.findIndex(e => e.k === (p.etapa_servico || "CONFIRMADO")));
      const tlWrap = document.createElement("div");
      tlWrap.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0;";
      etapas.forEach((et, idx) => {
        const feito = idx <= atualIdx;
        const step = document.createElement("div");
        step.style.cssText = feito
          ? "background:#dcfce7;color:#166534;border:1px solid #86efac;border-radius:8px;padding:6px 4px;text-align:center;font-size:.72rem;font-weight:800;"
          : "background:#f3f6f4;color:#7a8f83;border:1px solid rgba(212,175,55,0.22);border-radius:8px;padding:6px 4px;text-align:center;font-size:.72rem;font-weight:600;";
        step.textContent = (feito ? "✓ " : "○ ") + et.tit;
        tlWrap.appendChild(step);
      });
      card.appendChild(tlWrap);
    }
    const dataFmt = p.data_agendada ? p.data_agendada.split("-").reverse().join("/") : "—";
    const agLine = document.createElement("div");
    agLine.style.cssText = "font-weight:700;color:#e5c158;font-size:.88rem;margin-bottom:6px;";
    agLine.textContent = "📅 Agendamento: " + dataFmt + " às " + (p.horario_agendado || "");
    const itensTxt = document.createElement("div");
    itensTxt.style.cssText = "font-size:.85rem;color:#f5f5f7;margin-bottom:6px;line-height:1.4;";
    itensTxt.textContent = Array.isArray(p.itens) ? p.itens.map(i => i.qtd + "x " + i.nome).join(" • ") : "Serviço Herbo Clean";
    const foot = document.createElement("div");
    foot.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-top:1px solid #e6efe9;padding-top:8px;";
    const val = document.createElement("strong");
    val.textContent = "Total: " + formatBRL(Number(p.valor_total || 0));
    const waBtn = document.createElement("a");
    waBtn.href = "https://api.whatsapp.com/send?phone=5511926126244&text=" + encodeURIComponent("Não estou conseguindo realizar o pagamento (Pedido " + numPedido + ")");
    waBtn.target = "_blank";
    waBtn.style.cssText = "color:#e5c158;font-weight:700;font-size:.82rem;text-decoration:none;";
    waBtn.textContent = "💬 WhatsApp →";
    const rightActs = document.createElement("div"); rightActs.style.cssText = "display:flex;gap:10px;align-items:center;"; if (!pago) { const payBtn = document.createElement("button"); payBtn.className = "btn-green"; payBtn.style.cssText = "padding:6px 14px;font-size:.8rem;border-radius:999px;"; payBtn.textContent = "💳 Pagar Agora"; payBtn.onclick = () => pagarPedidoExistente(p, payBtn); rightActs.appendChild(payBtn); } rightActs.appendChild(waBtn); foot.append(val, rightActs);
    card.append(head, agLine, itensTxt, foot);
    body.appendChild(card);
  });
};
window.pagarPedidoExistente = async (p, btnEl) => {
  if (!sb) return;
  const docMatch = (p.cliente_documento || "").match(/\d{11,14}/);
  let cpfCnpj = docMatch ? docMatch[0] : "";
  if (!cpfCnpj) {
    cpfCnpj = (prompt("Informe seu CPF (11 dígitos) ou CNPJ para emitir a cobrança no Asaas:") || "").replace(/\D/g, "");
    if (cpfCnpj.length !== 11 && cpfCnpj.length !== 14) return alert("CPF ou CNPJ inválido.");
  }
  btnEl.disabled = true;
  btnEl.textContent = "Gerando fatura...";
  const { data: fnData, error: fnErr } = await sb.functions.invoke("criar-cobranca-asaas", {
    body: { pedido_id: p.id, nome: p.cliente_nome, email: p.cliente_email, valor: Number(p.valor_total), cpfCnpj }
  });
  btnEl.disabled = false;
  btnEl.textContent = "💳 Pagar Agora";
  if (fnData?.invoiceUrl) {
    window.open(fnData.invoiceUrl, "_blank");
  } else {
    alert("Asaas informou: " + (fnData?.error || fnErr?.message || "Erro ao gerar cobrança"));
  }
};

window.abrirTrabalheConosco = () => {
  const bg = garantirModal();
  bg.textContent = "";
  bg.style.display = "flex";

  const box = document.createElement("div");
  box.style.cssText = "background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);border-radius:18px;max-width:500px;width:100%;max-height:92vh;overflow-y:auto;padding:24px;position:relative;box-shadow:0 20px 50px rgba(0,0,0,.28);";

  const top = document.createElement("div");
  top.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e6efe9;padding-bottom:12px;margin-bottom:14px;";
  const tit = document.createElement("h3");
  tit.style.cssText = "font-size:1.25rem;color:#f5f5f7;margin:0;";
  tit.textContent = "💼 Trabalhe Conosco • Herbo Clean";
  const close = document.createElement("button");
  close.textContent = "✕";
  close.style.cssText = "background:#f1f7f3;border:none;border-radius:999px;width:32px;height:32px;font-weight:800;cursor:pointer;color:#e5c158;";
  close.onclick = () => { bg.style.display = "none"; };
  top.append(tit, close);

  const sub = document.createElement("p");
  sub.style.cssText = "font-size:.86rem;color:#a1a1aa;margin-bottom:14px;line-height:1.45;";
  sub.textContent = "Estamos em constante expansão no ABC Paulista (Santo André, São Bernardo, Mauá) e São Paulo Capital. Preencha seus dados abaixo para enviar seu perfil à nossa equipe:";

  const mkInp = (ph, id) => {
    const i = document.createElement("input");
    i.id = id;
    i.placeholder = ph;
    i.className = "cnpj-inp";
    i.style.cssText = "width:100%;margin-bottom:10px;";
    return i;
  };

  const inpNome = mkInp("👤 Nome Completo *", "tc-nome");
  const inpWhats = mkInp("📱 WhatsApp com DDD *", "tc-whats");
  const inpCidade = mkInp("📍 Cidade / Bairro onde mora (ex: Santo André) *", "tc-cidade");

  const selArea = document.createElement("select");
  selArea.id = "tc-area";
  selArea.className = "cnpj-inp";
  selArea.style.cssText = "width:100%;margin-bottom:10px;";
  [
    "Técnico de Higienização e Impermeabilização",
    "Auxiliar Técnico / Motorista (CNH B)",
    "Atendimento Comercial / Pós-Venda",
    "Parceiro Prestador de Serviços"
  ].forEach(op => {
    const o = document.createElement("option");
    o.value = op;
    o.textContent = "💼 Vaga: " + op;
    selArea.appendChild(o);
  });

  const selDisp = document.createElement("select");
  selDisp.id = "tc-disp";
  selDisp.className = "cnpj-inp";
  selDisp.style.cssText = "width:100%;margin-bottom:10px;";
  [
    "Disponibilidade: Integral (Comercial)",
    "Disponibilidade: Turno Noturno / Finais de Semana",
    "Disponibilidade: Total (Todos os turnos)"
  ].forEach(op => {
    const o = document.createElement("option");
    o.value = op;
    o.textContent = "🕒 " + op;
    selDisp.appendChild(o);
  });

  const txtExp = document.createElement("textarea");
  txtExp.id = "tc-exp";
  txtExp.rows = 3;
  txtExp.placeholder = "📝 Conte brevemente sua experiência (se já trabalhou com estofados, atendimento ou se possui CNH)...";
  txtExp.style.cssText = "width:100%;padding:10px 12px;border:1px solid #cbd9d0;border-radius:10px;font-size:.88rem;margin-bottom:14px;outline:none;font-family:inherit;";

  const btnEnv = document.createElement("button");
  btnEnv.className = "btn-green";
  btnEnv.style.cssText = "width:100%;padding:13px;border-radius:999px;font-size:.96rem;";
  btnEnv.textContent = "Enviar Candidatura via WhatsApp →";
  btnEnv.onclick = () => {
    const nm = inpNome.value.trim();
    const wa = inpWhats.value.trim();
    const cid = inpCidade.value.trim();
    if (nm.length < 3 || wa.length < 8 || cid.length < 2) {
      return alert("Por favor, preencha seu Nome, WhatsApp e Cidade para enviar a candidatura.");
    }
    const msg = [
      "Olá! Gostaria de me candidatar para trabalhar na *Herbo Clean*:",
      "• *Nome:* " + nm,
      "• *WhatsApp:* " + wa,
      "• *Cidade/Bairro:* " + cid,
      "• *Área:* " + selArea.value,
      "• *" + selDisp.value + "*",
      txtExp.value.trim() ? "• *Resumo:* " + txtExp.value.trim() : ""
    ].filter(Boolean).join("\n");

    window.open("https://api.whatsapp.com/send?phone=5511926126244&text=" + encodeURIComponent(msg), "_blank");
    bg.style.display = "none";
  };

  box.append(top, sub, inpNome, inpWhats, inpCidade, selArea, selDisp, txtExp, btnEnv);
  bg.appendChild(box);
};

window.abrirConsultaTicket = () => {
  const bg = garantirModal();
  bg.textContent = "";
  bg.style.display = "flex";

  const box = document.createElement("div");
  box.style.cssText = "background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);border-radius:18px;max-width:520px;width:100%;max-height:90vh;overflow-y:auto;padding:24px;position:relative;box-shadow:0 20px 50px rgba(0,0,0,.28);";

  const top = document.createElement("div");
  top.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e6efe9;padding-bottom:12px;margin-bottom:14px;";
  const tit = document.createElement("h3");
  tit.style.cssText = "font-size:1.25rem;color:#f5f5f7;margin:0;";
  tit.textContent = "🎫 Rastrear Pedido pelo Ticket";
  const close = document.createElement("button");
  close.textContent = "✕";
  close.style.cssText = "background:#f1f7f3;border:none;border-radius:999px;width:32px;height:32px;font-weight:800;cursor:pointer;color:#e5c158;";
  close.onclick = () => { bg.style.display = "none"; };
  top.append(tit, close);

  const sub = document.createElement("p");
  sub.style.cssText = "font-size:.86rem;color:#a1a1aa;margin-bottom:14px;";
  sub.textContent = "Digite o código do seu Ticket (ex: TKT-482910) recebido após a confirmação do pagamento:";

  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-bottom:16px;";
  const inp = document.createElement("input");
  inp.placeholder = "Ex: #TKT-482910";
  inp.className = "cnpj-inp";
  inp.style.cssText = "flex:1;text-transform:uppercase;font-weight:700;";
  const btn = document.createElement("button");
  btn.className = "btn-green";
  btn.textContent = "Buscar";
  row.append(inp, btn);

  const resBox = document.createElement("div");

  btn.onclick = async () => {
    const cod = inp.value.trim();
    if (cod.length < 4) return alert("Informe o código do Ticket.");
    resBox.textContent = "Consultando ticket...";
    if (!sb && window.supabase && window.HERBO_CFG) {
      sb = window.supabase.createClient(window.HERBO_CFG.url, window.HERBO_CFG.key);
    }
    const { data, error } = await sb.rpc("consultar_ticket_publico", { codigo_ticket: cod });
    resBox.textContent = "";
    const item = Array.isArray(data) ? data[0] : data;
    if (error || !item) {
      const errP = document.createElement("p");
      errP.style.cssText = "color:#b91c1c;font-weight:700;font-size:.88rem;text-align:center;padding:12px;background:#fef2f2;border-radius:10px;";
      errP.textContent = "Ticket não encontrado. Verifique o código informado (ex: TKT-XXXXXX).";
      resBox.appendChild(errP);
      return;
    }

    const card = document.createElement("div");
    card.style.cssText = "border:1.5px solid #86efac;border-radius:14px;padding:16px;background:#f7fcf9;";
    const dataFmt = item.data_agendada ? item.data_agendada.split("-").reverse().join("/") : "—";
    const h = document.createElement("div");
    h.style.cssText = "font-weight:800;color:#e5c158;font-size:1rem;margin-bottom:6px;";
    h.textContent = "🎫 #" + item.ticket + " • Olá, " + item.primeiro_nome + "!";

    const dt = document.createElement("div");
    dt.style.cssText = "font-size:.88rem;color:#f5f5f7;font-weight:700;margin-bottom:8px;";
    dt.textContent = "📅 Atendimento Agendado: " + dataFmt + " às " + (item.horario_agendado || "");

    const sv = document.createElement("div");
    sv.style.cssText = "font-size:.84rem;color:#475d51;margin-bottom:12px;";
    sv.textContent = "🧼 Serviços: " + (Array.isArray(item.itens) ? item.itens.map(i => i.qtd + "x " + i.nome).join(" • ") : "Serviço Herbo Clean");

    const etapas = [
      { k: "CONFIRMADO", tit: "1. Agendamento Confirmado" },
      { k: "ESCALADO", tit: "2. Equipe Escalada" },
      { k: "A_CAMINHO", tit: "3. Técnico a Caminho" },
      { k: "CONCLUIDO", tit: "4. Serviço Concluído" }
    ];
    const atualIdx = Math.max(0, etapas.findIndex(e => e.k === (item.etapa_servico || "CONFIRMADO")));
    const tlWrap = document.createElement("div");
    tlWrap.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px;";
    etapas.forEach((et, idx) => {
      const feito = idx <= atualIdx;
      const step = document.createElement("div");
      step.style.cssText = feito
        ? "background:#dcfce7;color:#166534;border:1px solid #86efac;border-radius:8px;padding:8px;text-align:center;font-size:.78rem;font-weight:800;"
        : "background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);color:#7a8f83;border:1px solid rgba(212,175,55,0.22);border-radius:8px;padding:8px;text-align:center;font-size:.78rem;font-weight:600;";
      step.textContent = (feito ? "✓ " : "○ ") + et.tit;
      tlWrap.appendChild(step);
    });

    const wa = document.createElement("a");
    wa.href = "https://api.whatsapp.com/send?phone=5511926126244&text=" + encodeURIComponent("Olá! Gostaria de falar sobre o meu Ticket #" + item.ticket);
    wa.target = "_blank";
    wa.style.cssText = "display:block;text-align:center;color:#e5c158;font-weight:700;font-size:.84rem;text-decoration:none;margin-top:6px;";
    wa.textContent = "💬 Dúvidas sobre este atendimento? Chamar no WhatsApp →";

    card.append(h, dt, sv, tlWrap, wa);
    resBox.appendChild(card);
  };

  box.append(top, sub, row, resBox);
  bg.appendChild(box);
  setTimeout(() => inp.focus(), 50);
};

(function() {
  const h1 = document.querySelector("h1");
  if (!h1) return;
  const antigo = document.getElementById("hc-hero-gif");
  if (antigo) antigo.remove();

  const pai = h1.parentElement;
  if (!pai) return;
  pai.style.display = "flex";
  pai.style.alignItems = "center";
  pai.style.justifyContent = "space-between";
  pai.style.gap = "24px";
  pai.style.flexWrap = "wrap";

  if (!pai.querySelector(".hc-hero-txt-wrap")) {
    const txtWrap = document.createElement("div");
    txtWrap.className = "hc-hero-txt-wrap";
    txtWrap.style.cssText = "flex:1;min-width:280px;";
    while (pai.firstChild) { txtWrap.appendChild(pai.firstChild); }
    pai.appendChild(txtWrap);
  }

  const styleSlider = document.createElement("style");
  styleSlider.textContent = `
    @keyframes hcCompareClip {
      0%, 100% { clip-path: inset(0 78% 0 0); }
      50% { clip-path: inset(0 12% 0 0); }
    }
    @keyframes hcCompareBar {
      0%, 100% { left: 22%; }
      50% { left: 88%; }
    }
    .hc-after-layer { animation: hcCompareClip 4.2s ease-in-out infinite; }
    .hc-divider-line { animation: hcCompareBar 4.2s ease-in-out infinite; }
  `;
  document.head.appendChild(styleSlider);

  const box = document.createElement("div");
  box.id = "hc-hero-gif";
  box.style.cssText = "flex-shrink:0;background:#141418;color:#f5f5f7;border:1px solid rgba(212,175,55,0.3);padding:8px;border-radius:18px;border:1.5px solid #cbe3d5;box-shadow:0 10px 26px rgba(20,122,67,.12);width:295px;";

  box.innerHTML = `
    <div style="position:relative;width:100%;height:152px;border-radius:12px;overflow:hidden;background:#070707;">
      <!-- Camada ANTES (sofá escurecido com manchas realistas sobre o estofado) -->
      <div style="position:absolute;inset:0;width:100%;height:100%;">
        <img src="midia/real/studio-sofa-retratil.jpg" alt="Sofá Antes da Higienização" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:brightness(0.55) sepia(0.45) contrast(0.9);">
        <svg viewBox="0 0 280 152" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:multiply;">
          <defs>
            <radialGradient id="hcStain1"><stop offset="0%" stop-color="#3b2614" stop-opacity="0.88"/><stop offset="65%" stop-color="#5c3d22" stop-opacity="0.45"/><stop offset="100%" stop-color="#5c3d22" stop-opacity="0"/></radialGradient>
            <radialGradient id="hcStain2"><stop offset="0%" stop-color="#2a1d12" stop-opacity="0.82"/><stop offset="70%" stop-color="#4a3520" stop-opacity="0.38"/><stop offset="100%" stop-color="#4a3520" stop-opacity="0"/></radialGradient>
          </defs>
          <!-- Manchas concentradas no assento, braço e encosto do sofá -->
          <ellipse cx="148" cy="96" rx="34" ry="15" fill="url(#hcStain1)"/>
          <ellipse cx="188" cy="102" rx="28" ry="13" fill="url(#hcStain2)"/>
          <ellipse cx="168" cy="72" rx="22" ry="14" fill="url(#hcStain1)"/>
          <ellipse cx="205" cy="76" rx="19" ry="12" fill="url(#hcStain2)"/>
          <ellipse cx="122" cy="104" rx="20" ry="10" fill="url(#hcStain2)"/>
          <circle cx="155" cy="88" r="5" fill="#2b1a0e" opacity="0.65"/>
          <circle cx="179" cy="95" r="4" fill="#2b1a0e" opacity="0.6"/>
          <circle cx="195" cy="84" r="6" fill="#3a2414" opacity="0.5"/>
        </svg>
      </div>
      <span style="position:absolute;top:8px;right:8px;background:rgba(0,0,0,0.68);color:#d1d5db;font-size:.66rem;font-weight:800;padding:3px 8px;border-radius:999px;letter-spacing:.5px;">ANTES</span>

      <!-- Camada DEPOIS (sofá limpo e renovado revelado pela linha) -->
      <div class="hc-after-layer" style="position:absolute;inset:0;width:100%;height:100%;background:#070707;">
        <img src="midia/real/studio-sofa-retratil.jpg" alt="Sofá Higienizado Herbo Clean" style="width:100%;height:100%;object-fit:contain;filter:brightness(1.12) contrast(1.06) saturate(1.12);">
        <span style="position:absolute;top:8px;left:8px;background:#147a43;color:#fff;font-size:.66rem;font-weight:800;padding:3px 8px;border-radius:999px;letter-spacing:.5px;">✨ DEPOIS</span>
      </div>

      <!-- Linha divisória luminosa -->
      <div class="hc-divider-line" style="position:absolute;top:0;bottom:0;width:2.5px;background:#4ade80;box-shadow:0 0 10px #22c55e;">
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:999px;background:#147a43;border:2px solid #fff;color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;font-weight:900;">↔</div>
      </div>
    </div>
    <div style="font-size:.74rem;color:#e5c158;font-weight:800;text-align:center;margin-top:6px;">✨ Antes & Depois • Extração Profunda ANVISA</div>
  `;

  pai.appendChild(box);
})();



































