let regiao = "padrao", tipoConta = "Pessoa Física", catAtual = "Todos", buscaTexto = "", userLogado = null, sb = null;
let dadosCep = JSON.parse(localStorage.getItem("herbo_cep_pf") || "null");
let empresa = JSON.parse(localStorage.getItem("herbo_empresa") || "null");
let carrinho = JSON.parse(localStorage.getItem("herbo_carrinho") || "[]");
const qtds = {}, FATORES = { padrao: 1.0, nobre: 338.60 / 249.90 };

const HORARIOS_DISPONIVEIS = [
  { hora: "08:00", turno: "Comercial" },
  { hora: "10:00", turno: "Comercial" },
  { hora: "12:00", turno: "Comercial" },
  { hora: "14:00", turno: "Comercial" },
  { hora: "16:00", turno: "Comercial" },
  { hora: "18:30", turno: "Noturno" },
  { hora: "20:30", turno: "Noturno" }
];

const BAIRROS_NOBRES = ["jardim paulista","jardim america","jardim europa","jardim paulistano","itaim bibi","vila nova conceicao","moema","pinheiros","alto de pinheiros","higienopolis","pacaembu","perdizes","vila madalena","brooklin","campo belo","morumbi","panamby","alphaville","tambore","chacara klabin","analia franco","jardim do mar","nova petropolis","jardim","santa paula","barcelona"];
const CATS = ["Todos","Mais agendados","Sofás e Estofados","Colchões e Cama","Cadeiras e Poltronas","Tapetes e Carpetes","Automotivo e Frota","Impermeabilização","Itens Especiais"];

const SERVICOS = [
    { id:"limp-teatro", top:false, imp:false, cat:"Corporativo", nome:"Limpeza de Poltronas de Teatro (por assento)", desc:"Higienização profunda e sanitização de poltronas estofadas de teatro e auditório.", tempo:"15 min", preco:45, img:"midia/real/studio-escritorio.png" },
  { id:"limp-cinema", top:false, imp:false, cat:"Corporativo", nome:"Limpeza de Poltronas de Cinema (por assento)", desc:"Extração profunda e remoção de odores e manchas em poltronas de cinema.", tempo:"15 min", preco:45, img:"midia/real/studio-escritorio.png" },
  { id:"limp-persiana", top:false, imp:false, cat:"Tapetes e Carpetes", nome:"Limpeza de Persiana (por m²)", desc:"Higienização técnica de persianas verticais, horizontais, rolô ou romana.", tempo:"40 min", preco:69, img:"midia/real/studio-tapete.png" },
  { id:"limp-cortina", top:false, imp:false, cat:"Tapetes e Carpetes", nome:"Limpeza de Cortina (por m²)", desc:"Higienização e revitalização de cortinas de tecido, voil ou blackout.", tempo:"50 min", preco:79, img:"midia/real/studio-tapete.png" },
  { id:"imp-teatro", top:false, imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Poltrona de Teatro (unid.)", desc:"Proteção contra líquidos e manchas para assentos de teatro e auditório.", tempo:"15 min", preco:59, img:"midia/real/studio-escritorio.png" },
  { id:"imp-cinema", top:false, imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Poltrona de Cinema (unid.)", desc:"Blindagem hidrorepelente contra derramamentos de bebidas em salas de cinema.", tempo:"15 min", preco:59, img:"midia/real/studio-escritorio.png" },
  { id:"imp-persiana", top:false, imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Persiana (por m²)", desc:"Proteção repelente contra umidade e poeira para persianas em tecido.", tempo:"30 min", preco:89, img:"midia/real/studio-tapete.png" },
  { id:"imp-cortina", top:false, imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Cortina (por m²)", desc:"Blindagem contra manchas e umidade sem alterar o caimento do tecido.", tempo:"40 min", preco:99, img:"midia/real/studio-tapete.png" },
  { id:"limp-sofa", top:true, imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Sofá Retrátil 2 Módulos", desc:"Higienização profunda por extração em toda a estrutura, encosto e almofadas.", tempo:"1h 30min", preco:249.90, img:"midia/real/studio-sofa-retratil.jpg" },
  { id:"imp-sofa", top:true, imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Sofá", desc:"Blindagem hidrorepelente contra líquidos e manchas sem alterar o toque.", tempo:"1h", preco:449, img:"midia/real/studio-sofa.png" },
  { id:"limp-tapete", top:true, imp:false, cat:"Tapetes e Carpetes", nome:"Limpeza de Tapete", desc:"Limpeza técnica de tapetes de fibras naturais, sintéticas ou pelo alto.", tempo:"45 min", preco:189, img:"midia/real/studio-tapete.png" },
  { id:"limp-poltrona", top:true, imp:false, cat:"Cadeiras e Poltronas", nome:"Limpeza de Poltrona", desc:"Poltronas fixas, decorativas ou reclináveis (valor por unidade).", tempo:"40 min", preco:149, img:"midia/real/studio-poltrona-reclinavel.jpg" },
  { id:"limp-cadeira", top:true, imp:false, cat:"Cadeiras e Poltronas", nome:"Limpeza de Cadeira", desc:"Assento e encosto de cadeiras de jantar ou escritório (por unidade).", tempo:"20 min", preco:50, img:"midia/real/studio-cadeira.jpg" },
  { id:"imp-cadeira", top:true, imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Cadeira", desc:"Proteção contra derramamentos em cadeiras estofadas (por unidade).", tempo:"15 min", preco:65, img:"midia/real/studio-cadeira.jpg" },
  { id:"limp-colchao", top:true, imp:false, cat:"Colchões e Cama", nome:"Limpeza de Colchão", desc:"Extração e sanitização frente e verso eliminando ácaros e manchas.", tempo:"1h", preco:249, img:"midia/real/studio-colchao.png" },
  { id:"limp-ar", top:true, imp:false, cat:"Itens Especiais", nome:"Limpeza de Ar Condicionado", desc:"Higienização técnica de filtros, serpentina e bandeja.", tempo:"1h", preco:179, img:"midia/real/studio-ar.png" },
  { id:"limp-auto", top:true, imp:false, cat:"Automotivo e Frota", nome:"Limpeza de Automóvel", desc:"Higienização profunda de bancos e interior de veículos.", tempo:"2h 30min", preco:299, img:"midia/real/carro.jpg" },
  { id:"limp-prot", imp:false, cat:"Colchões e Cama", nome:"Limpeza de Protetor Acolchoado", desc:"Higienização e sanitização antiácaro de protetor acolchoado.", tempo:"35 min", preco:89, img:"midia/real/studio-colchao.png" },
  { id:"limp-embarc", imp:false, cat:"Automotivo e Frota", nome:"Limpeza de Embarcação", desc:"Estofados náuticos, lanchas e cabines.", tempo:"3h", preco:590, img:"midia/real/lancha.jpg" },
  { id:"limp-aero", imp:false, cat:"Automotivo e Frota", nome:"Limpeza de Aeronave", desc:"Higienização técnica de poltronas e carpetes executivos.", tempo:"3h", preco:890, img:"midia/real/aviao.jpg" },
  { id:"limp-van", imp:false, cat:"Automotivo e Frota", nome:"Limpeza de Van", desc:"Higienização completa de bancos e interior de vans.", tempo:"3h", preco:449, img:"midia/real/van.jpg" },
  { id:"limp-box", imp:false, cat:"Colchões e Cama", nome:"Limpeza de Box", desc:"Higienização externa de base box solteiro, casal ou queen.", tempo:"40 min", preco:139, img:"midia/real/studio-colchao.png" },
  { id:"limp-cabec", imp:false, cat:"Colchões e Cama", nome:"Limpeza de Cabeceira", desc:"Limpeza profunda de cabeceiras estofadas.", tempo:"50 min", preco:169, img:"midia/real/studio-colchao.png" },
  { id:"limp-long", imp:false, cat:"Cadeiras e Poltronas", nome:"Limpeza de Longarina", desc:"Assentos corporativos ou de recepção.", tempo:"1h", preco:149, img:"midia/real/studio-escritorio.png" },
  { id:"limp-espuma", imp:false, cat:"Itens Especiais", nome:"Limpeza de Espuma Acústica", desc:"Higienização cuidadosa de painéis acústicos.", tempo:"1h 30min", preco:249, img:"midia/real/studio-tapete.png" },
  { id:"limp-recam", imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Récamier", desc:"Limpeza profunda de récamier ou calçadeira estofada.", tempo:"40 min", preco:149, img:"midia/real/studio-poltrona.png" },
  { id:"limp-canto", imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Canto Alemão", desc:"Higienização completa de assentos e encostos sob medida.", tempo:"1h 30min", preco:259, img:"midia/real/studio-sofa.png" },
  { id:"limp-fant", imp:false, cat:"Itens Especiais", nome:"Limpeza de Fantasia Estofada", desc:"Higienização e sanitização de fantasias e mascotes.", tempo:"1h", preco:159, img:"midia/real/pet.jpg" },
  { id:"limp-parede", imp:false, cat:"Tapetes e Carpetes", nome:"Limpeza de Parede ou Teto Acarpetado", desc:"Extração técnica para revestimentos acarpetados.", tempo:"2h", preco:349, img:"midia/real/studio-tapete.png" },
  { id:"limp-trav", imp:false, cat:"Colchões e Cama", nome:"Limpeza de Travesseiro", desc:"Sanitização profunda e eliminação de ácaros.", tempo:"25 min", preco:45, img:"midia/real/studio-colchao.png" },
  { id:"limp-banq", imp:false, cat:"Cadeiras e Poltronas", nome:"Limpeza de Banqueta", desc:"Higienização de banquetas estofadas.", tempo:"20 min", preco:45, img:"midia/real/studio-cadeira.jpg" },
  { id:"limp-chaise", imp:false, cat:"Cadeiras e Poltronas", nome:"Limpeza de Chaise Longue", desc:"Higienização completa de chaise estofada.", tempo:"50 min", preco:179, img:"midia/real/studio-poltrona-reclinavel.jpg" },
  { id:"limp-onib", imp:false, cat:"Automotivo e Frota", nome:"Limpeza de Ônibus", desc:"Higienização profissional de poltronas de frota.", tempo:"4h", preco:790, img:"midia/real/van.jpg" },
  { id:"limp-futt", imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Futton", desc:"Higienização completa de futton ou almofadão.", tempo:"45 min", preco:139, img:"midia/real/studio-poltrona.png" },
  { id:"limp-igreja", imp:false, cat:"Cadeiras e Poltronas", nome:"Limpeza de Banco de Igreja", desc:"Higienização de bancos estofados por peça.", tempo:"45 min", preco:129, img:"midia/real/studio-escritorio.png" },
  { id:"limp-moises", imp:false, cat:"Itens Especiais", nome:"Limpeza de Moisés", desc:"Sanitização hipoalergênica segura para moisés.", tempo:"40 min", preco:119, img:"midia/real/bebe.jpg" },
  { id:"limp-diva", imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Divã", desc:"Higienização profunda de divã estofado.", tempo:"50 min", preco:189, img:"midia/real/studio-poltrona.png" },
  { id:"limp-namor", imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Namoradeira", desc:"Higienização profunda de namoradeira estofada.", tempo:"50 min", preco:189, img:"midia/real/studio-sofa.png" },
  { id:"limp-pet", imp:false, cat:"Itens Especiais", nome:"Limpeza de Cama para Pet", desc:"Higienização e eliminação de odores e ácaros.", tempo:"30 min", preco:69, img:"midia/real/studio-poltrona.png" },
  { id:"limp-pillow", imp:false, cat:"Colchões e Cama", nome:"Limpeza de Pillow Top", desc:"Extração profunda e sanitização de pillow top.", tempo:"45 min", preco:149, img:"midia/real/studio-colchao.png" },
  { id:"limp-puff", imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Puff", desc:"Puff decorativo pequeno, médio ou baú.", tempo:"30 min", preco:79, img:"midia/real/studio-poltrona.png" },
  { id:"limp-carp", imp:false, cat:"Tapetes e Carpetes", nome:"Limpeza de Carpete", desc:"Extração profunda para carpetes residenciais ou comerciais.", tempo:"1h 30min", preco:289, img:"midia/real/studio-tapete.png" },
  { id:"limp-carr", imp:false, cat:"Itens Especiais", nome:"Limpeza de Carrinho de Bebê", desc:"Sanitização hipoalergênica completa de carrinho de bebê.", tempo:"45 min", preco:129, img:"midia/real/bebe.jpg" },
  { id:"limp-almof", imp:false, cat:"Sofás e Estofados", nome:"Limpeza de Almofada", desc:"Higienização por unidade de almofada.", tempo:"15 min", preco:35, img:"midia/real/studio-colchao.png" },
  { id:"limp-bebe", imp:false, cat:"Itens Especiais", nome:"Limpeza de Bebê Conforto", desc:"Sanitização segura para bebê conforto.", tempo:"40 min", preco:109, img:"midia/real/bebe.jpg" },
  { id:"imp-polt", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Poltrona", desc:"Blindagem contra líquidos para poltronas.", tempo:"40 min", preco:229, img:"midia/real/studio-poltrona-reclinavel.jpg" },
  { id:"imp-aero", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Aeronave", desc:"Proteção técnica certificada para aeronaves.", tempo:"2h", preco:1290, img:"midia/real/aviao.jpg" },
  { id:"imp-almof", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Almofada", desc:"Proteção hidrorepelente por unidade.", tempo:"15 min", preco:49, img:"midia/real/studio-colchao.png" },
  { id:"imp-auto", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Automóvel", desc:"Proteção dos bancos do veículo contra líquidos.", tempo:"1h 30min", preco:389, img:"midia/real/carro.jpg" },
  { id:"imp-canto", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Canto Alemão", desc:"Blindagem completa para canto alemão.", tempo:"1h", preco:369, img:"midia/real/studio-sofa.png" },
  { id:"imp-pet", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Cama para Pet", desc:"Proteção repelente contra líquidos.", tempo:"25 min", preco:99, img:"midia/real/studio-poltrona.png" },
  { id:"imp-igreja", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Banco de Igreja", desc:"Blindagem contra manchas por banco.", tempo:"30 min", preco:189, img:"midia/real/studio-escritorio.png" },
  { id:"imp-cabec", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Cabeceira", desc:"Proteção para cabeceiras estofadas.", tempo:"40 min", preco:239, img:"midia/real/studio-colchao.png" },
  { id:"imp-banq", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Banqueta", desc:"Proteção para banquetas estofadas.", tempo:"15 min", preco:65, img:"midia/real/studio-cadeira.jpg" },
  { id:"imp-box", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Box", desc:"Proteção lateral para base box.", tempo:"30 min", preco:199, img:"midia/real/studio-colchao.png" },
  { id:"imp-colchao", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Colchão", desc:"Proteção hidrorepelente para colchões.", tempo:"1h", preco:319, img:"midia/real/studio-colchao.png" },
  { id:"imp-embarc", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Embarcação", desc:"Proteção náutica contra umidade e manchas.", tempo:"2h", preco:790, img:"midia/real/lancha.jpg" },
  { id:"imp-futt", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Futton", desc:"Proteção contra líquidos para futton.", tempo:"35 min", preco:199, img:"midia/real/studio-poltrona.png" },
  { id:"imp-long", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Longarina", desc:"Proteção para longarinas corporativas.", tempo:"45 min", preco:219, img:"midia/real/studio-escritorio.png" },
  { id:"imp-diva", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Divã", desc:"Proteção hidrorepelente para divã.", tempo:"40 min", preco:269, img:"midia/real/studio-poltrona.png" },
  { id:"imp-espuma", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Espuma Acústica", desc:"Proteção repelente para painéis acústicos.", tempo:"1h", preco:329, img:"midia/real/studio-tapete.png" },
  { id:"imp-fant", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Fantasia Estofada", desc:"Proteção contra suor e líquidos.", tempo:"40 min", preco:219, img:"midia/real/pet.jpg" },
  { id:"imp-chaise", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Chaise Longue", desc:"Proteção contra manchas para chaise.", tempo:"40 min", preco:249, img:"midia/real/studio-poltrona-reclinavel.jpg" },
  { id:"imp-moises", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Moisés", desc:"Proteção atóxica contra líquidos.", tempo:"30 min", preco:169, img:"midia/real/bebe.jpg" },
  { id:"imp-pillow", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Pillow Top", desc:"Proteção hidrorepelente para pillow top.", tempo:"35 min", preco:209, img:"midia/real/studio-colchao.png" },
  { id:"imp-puff", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Puff", desc:"Proteção contra líquidos para puff.", tempo:"25 min", preco:119, img:"midia/real/studio-poltrona.png" },
  { id:"imp-van", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Van", desc:"Proteção dos bancos de vans.", tempo:"2h", preco:590, img:"midia/real/van.jpg" },
  { id:"imp-recam", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Récamier", desc:"Proteção hidrorepelente para récamier.", tempo:"35 min", preco:219, img:"midia/real/studio-poltrona.png" },
  { id:"imp-prot", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Protetor Acolchoado", desc:"Proteção repelente para protetor acolchoado.", tempo:"30 min", preco:129, img:"midia/real/studio-colchao.png" },
  { id:"imp-parede", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Parede ou Teto Acarpetado", desc:"Proteção para revestimentos acarpetados.", tempo:"1h 30min", preco:459, img:"midia/real/studio-tapete.png" },
  { id:"imp-namor", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Namoradeira", desc:"Proteção hidrorepelente para namoradeira.", tempo:"40 min", preco:269, img:"midia/real/studio-sofa.png" },
  { id:"imp-onib", imp:true, cat:"Impermeabilização", nome:"Impermeabilização de Ônibus", desc:"Proteção completa de poltronas de ônibus.", tempo:"3h", preco:1190, img:"midia/real/van.jpg" }
];

const norm = s => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const podeVerPreco = () => userLogado && (tipoConta === "Pessoa Física" ? !!dadosCep : !!empresa);
const brl = v => (Math.round(v * FATORES[regiao] * 100) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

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
    st.id = "cep-st"; if (dadosCep) st.textContent = "✓ " + dadosCep.end;
  } else {
    regiao = "padrao";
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
    const isNobre = norm(d.localidade) === "sao paulo" || BAIRROS_NOBRES.some(b => norm(d.bairro).includes(b));
    regiao = isNobre ? "nobre" : "padrao";
    dadosCep = { cep: c, end: d.logradouro + " - " + d.bairro + ", " + d.localidade + "/" + d.uf, nobre: isNobre };
    localStorage.setItem("herbo_cep_pf", JSON.stringify(dadosCep));
    st.textContent = "✓ " + dadosCep.end;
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
        const end = d.estabelecimento ? (d.estabelecimento.logradouro + ", " + d.estabelecimento.numero) : (d.logradouro + ", " + d.numero + " - " + d.municipio);
        empresa = { cnpj: c, razao, end };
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
    const q = qtds[s.id] || 1;
    const card = document.createElement("div"); card.className = "card"; card.style.position = "relative";
    if (s.imp) {
      const selo = document.createElement("span");
      selo.style.cssText = "position:absolute;top:10px;right:10px;background:#dcf3e4;border:1px solid #b5dec4;border-radius:8px;padding:3px 7px;font-size:.8rem;font-weight:700;color:#147a43;";
      selo.textContent = "🛡️";
      card.appendChild(selo);
    }
    const img = document.createElement("img"); img.src = s.img; img.alt = s.nome;
    const body = document.createElement("div"); body.className = "card-body";
    const tit = document.createElement("div"); tit.className = "card-title"; tit.textContent = s.nome + " ⭐ 5";
    const desc = document.createElement("div"); desc.className = "card-desc"; desc.textContent = s.desc;
    const tm = document.createElement("div"); tm.className = "card-time"; tm.textContent = "🕒 Duração estimada: " + s.tempo;
    body.append(tit, desc, tm);

    if (!userLogado) {
      const lock = document.createElement("div");
      lock.style.cssText = "background:#f1f7f3;border:1px dashed #b9d6c4;border-radius:9px;padding:10px;text-align:center;font-size:.83rem;font-weight:700;color:#147a43;margin-bottom:10px;";
      lock.textContent = "🔒 Faça login com Google para ver o valor";
      const btn = document.createElement("button"); btn.className = "btn-green"; btn.style.width = "100%"; btn.textContent = "Entrar com Google"; btn.onclick = loginGoogle;
      body.append(lock, btn);
    } else if (!liberado) {
      const warn = document.createElement("div");
      warn.style.cssText = "background:#fff8eb;border:1px dashed #e6c68a;border-radius:9px;padding:10px;text-align:center;font-size:.83rem;font-weight:700;color:#8a5a00;";
      warn.textContent = tipoConta === "Pessoa Física" ? "📍 Informe seu CEP acima para ver o valor" : "🏢 Consulte o CNPJ acima para ver o valor";
      body.appendChild(warn);
    } else {
      const prow = document.createElement("div"); prow.className = "card-price-row";
      const pr = document.createElement("span"); pr.className = "price"; pr.textContent = brl(s.preco);
      const qbox = document.createElement("div"); qbox.className = "qty";
      const bm = document.createElement("button"); bm.textContent = "-"; bm.onclick = () => { qtds[s.id] = Math.max(1, (qtds[s.id] || 1) - 1); sp.textContent = qtds[s.id]; };
      const sp = document.createElement("span"); sp.textContent = q;
      const bp = document.createElement("button"); bp.textContent = "+"; bp.onclick = () => { qtds[s.id] = (qtds[s.id] || 1) + 1; sp.textContent = qtds[s.id]; };
      qbox.append(bm, sp, bp); prow.append(pr, qbox);
      const add = document.createElement("button"); add.className = "btn-green"; add.style.width = "100%"; add.textContent = "+ Adicionar ao carrinho";
      add.onclick = () => addCart(s.id);
      body.append(prow, add);
    }
    card.append(img, body);
    grid.appendChild(card);
  });
}

window.addCart = id => {
  const s = SERVICOS.find(x => x.id === id), unit = Math.round(s.preco * FATORES[regiao] * 100) / 100, q = qtds[id] || 1;
  const ex = carrinho.find(i => i.id === id && i.regiao === regiao);
  if (ex) ex.qtd += q; else carrinho.push({ id: s.id, nome: s.nome, preco: unit, qtd: q, regiao });
  localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho));
  document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
  abrirCarrinho();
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
      const row = document.createElement("div"); row.style.cssText = "border:1px solid #e2ede6;border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center;";
      const info = document.createElement("div"); info.textContent = it.qtd + "x " + it.nome + " — " + (liberado ? (it.preco * it.qtd).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}) : "🔒 Oculto");
      const rm = document.createElement("button"); rm.textContent = "Remover"; rm.style.cssText = "background:none;border:none;color:#c0392b;font-weight:700;cursor:pointer;";
      rm.onclick = () => { carrinho.splice(i, 1); localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho)); document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0); abrirCarrinho(); };
      row.append(info, rm); list.appendChild(row);
    });

    if (liberado) {
      const amanha = new Date(Date.now() + 86400000).toISOString().split("T")[0];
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

  document.getElementById("cart-total").textContent = liberado ? tot.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}) : "🔒 Oculto";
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
  if (nomeResp.length < 3) {
    document.getElementById("ag-nome")?.focus();
    return alert("Por favor, informe o seu Nome Completo antes de concluir.");
  }
  if (whatsRaw.length < 10) {
    document.getElementById("ag-whats")?.focus();
    return alert("Por favor, informe um número de WhatsApp válido com DDD before de concluir.");
  }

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
    valor_total: total,
    data_agendada: dt,
    horario_agendado: hr,
    status_pagamento: "AGUARDANDO_ASAAS"
  }).select().single();

  if (error) return alert("Erro ao registrar pedido: " + error.message);

  try {
    const { data: fnData } = await sb.functions.invoke("criar-cobranca-asaas", {
      body: { pedido_id: pedido.id, nome: pedido.cliente_nome, email: pedido.cliente_email, valor: total }
    });
    if (fnData?.invoiceUrl) {
      carrinho = new Array(); localStorage.setItem("herbo_carrinho", "[]");
      window.location.href = fnData.invoiceUrl;
      return;
    }
  } catch (e) {}

  carrinho = new Array(); localStorage.setItem("herbo_carrinho", "[]");
  alert("✅ Pedido e horário (" + dt + " às " + hr + ") registrados! Assim que ativar sua chave do Asaas, o link Pix/Cartão abrirá automaticamente.");
  location.reload();
};

window.fecharCarrinho = () => document.getElementById("drawer-bg").classList.remove("open");

document.getElementById("sel-regiao").style.display = "none";
document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
renderCats();
atualizarBarraLocal();
renderServicos();
initAuth();
