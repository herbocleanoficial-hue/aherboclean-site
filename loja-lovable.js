let regiao = "padrao", tipoConta = "Pessoa Física", catAtual = "Todos", userLogado = null, sb = null;
let dadosCep = JSON.parse(localStorage.getItem("herbo_cep_pf") || "null");
let empresa = JSON.parse(localStorage.getItem("herbo_empresa") || "null");
let carrinho = JSON.parse(localStorage.getItem("herbo_carrinho") || "[]");
const qtds = {}, FATORES = { padrao: 1.0, nobre: 1.25 };

const BAIRROS_NOBRES = ["jardim paulista","jardim america","jardim europa","jardim paulistano","itaim bibi","vila nova conceicao","moema","pinheiros","alto de pinheiros","higienopolis","pacaembu","perdizes","vila madalena","brooklin","campo belo","morumbi","panamby","alphaville","tambore","chacara klabin","analia franco","jardim do mar","nova petropolis","jardim","santa paula","barcelona"];
const CATS = ["Todos","Sofás","Colchões","Cadeiras","Poltronas","Tapetes","Bancos automotivos","Impermeabilização"];
const SERVICOS = [
  { id:"cad", cat:"Cadeiras", nome:"Higienização de cadeira estofada", desc:"Assento e encosto por unidade.", tempo:"20 min", preco:50, img:"midia/card-cadeiras.jpg" },
  { id:"tap5", cat:"Tapetes", nome:"Higienização de tapete até 5 m²", desc:"Fibras naturais ou sintéticas.", tempo:"45 min", preco:189, img:"midia/card-tapetes.png" },
  { id:"col1", cat:"Colchões", nome:"Higienização de colchão de solteiro", desc:"Extração nos dois lados.", tempo:"45 min", preco:199, img:"midia/card-colchoes.png" },
  { id:"aut1", cat:"Bancos automotivos", nome:"Higienização de bancos de carro", desc:"Tecido ou couro com hidratação.", tempo:"2h", preco:299, img:"midia/card-automotivos.png" },
  { id:"sof2", cat:"Sofás", nome:"Higienização de sofá 2 lugares", desc:"Extração profunda e sanitização.", tempo:"1h", preco:249, img:"midia/card-sofas.png" },
  { id:"imp2", cat:"Impermeabilização", nome:"Impermeabilização de sofá até 2 lugares", desc:"Proteção contra líquidos.", tempo:"1h", preco:449, img:"midia/card-impermeabilizacao.png" },
  { id:"pol1", cat:"Poltronas", nome:"Higienização de poltrona", desc:"Fixa ou decorativa por unidade.", tempo:"40 min", preco:149, img:"midia/card-poltronas.png" },
  { id:"aut2", cat:"Bancos automotivos", nome:"Higienização interna completa", desc:"Bancos, teto, carpetes e portas.", tempo:"3h 30min", preco:489, img:"midia/card-automotivos.png" },
  { id:"col2", cat:"Colchões", nome:"Higienização de colchão de casal", desc:"Extração profunda dos dois lados.", tempo:"1h", preco:319, img:"midia/card-colchoes.png" },
  { id:"sof3", cat:"Sofás", nome:"Higienização de sofá 3 lugares", desc:"Para sofás padrão ou retráteis.", tempo:"1h 30min", preco:429, img:"midia/card-sofas.png" },
  { id:"col3", cat:"Colchões", nome:"Higienização de colchão queen/king", desc:"Colchões grandes frente e verso.", tempo:"1h 20min", preco:319, img:"midia/card-colchoes.png" },
  { id:"sofc", cat:"Sofás", nome:"Higienização de sofá de canto", desc:"Sofás em L até 5 lugares.", tempo:"2h", preco:429, img:"midia/card-sofas.png" }
];

const norm = s => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const podeVerPreco = () => userLogado && (tipoConta === "Pessoa Física" ? !!dadosCep : !!empresa);
const brl = v => Math.round(v * FATORES[regiao]).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

async function initAuth() {
  if (!window.supabase || !window.HERBO_CFG) return;
  sb = window.supabase.createClient(window.HERBO_CFG.url, window.HERBO_CFG.key);
  const { data: { user } } = await sb.auth.getUser();
  userLogado = user;
  if (user) {
    const adm = user.email.toLowerCase() === window.HERBO_CFG.admin.toLowerCase();
    document.getElementById("auth-area").innerHTML = (adm ? '<a href="admin.html" class="btn-green">👑 Painel Admin</a> ' : '') + '<button class="btn-outline" onclick="sairGoogle()">👤 ' + user.email.split("@")[0] + ' (Sair)</button>';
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
  if (!userLogado) {
    box.classList.remove("show");
    box.innerHTML = "";
    return;
  }
  box.classList.add("show");
  if (tipoConta === "Pessoa Física") {
    regiao = dadosCep?.nobre ? "nobre" : "padrao";
    box.innerHTML = '<strong style="color:#147a43;">📍 Pessoa Física — Informe seu CEP para liberar os valores da sua região:</strong><div class="cnpj-row"><input id="cep-pf" class="cnpj-inp" placeholder="00000-000" maxlength="9" value="' + (dadosCep?.cep || "") + '"><button class="btn-green" onclick="validarCepPF()">Confirmar CEP</button></div><div id="cep-st" style="margin-top:8px;font-weight:700;font-size:.88rem;">' + (dadosCep ? "✓ " + dadosCep.end : "") + '</div>';
  } else {
    regiao = "padrao";
    box.innerHTML = '<strong style="color:#147a43;">🏢 Empresas — Informe o CNPJ para liberar a contratação:</strong><div class="cnpj-row"><input id="cnpj-inp" class="cnpj-inp" placeholder="00.000.000/0000-00" maxlength="18" value="' + (empresa?.cnpj || "") + '"><button class="btn-green" onclick="consultarCnpj()">Consultar CNPJ</button></div><div id="cnpj-status" style="margin-top:8px;font-weight:700;font-size:.88rem;">' + (empresa ? "✓ " + empresa.razao + " | " + empresa.end : "") + '</div>';
  }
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
    const isNobre = BAIRROS_NOBRES.some(b => norm(d.bairro).includes(b));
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
  document.getElementById("cats-row").innerHTML = CATS.map(c => '<button class="cat-pill ' + (c === catAtual ? "active" : "") + '" onclick="filtrarCat(\'' + c + '\')">' + c + '</button>').join("");
}
window.filtrarCat = c => { catAtual = c; renderCats(); renderServicos(); };

function renderServicos() {
  const grid = document.getElementById("services-grid");
  const liberado = podeVerPreco();
  grid.innerHTML = SERVICOS.filter(s => catAtual === "Todos" || s.cat === catAtual).map(s => {
    const q = qtds[s.id] || 1;
    if (!userLogado) return '<div class="card"><img src="' + s.img + '"><div class="card-body"><div class="card-title">' + s.nome + '</div><div class="card-desc">' + s.desc + '</div><div class="card-time">🕒 ' + s.tempo + '</div><div style="background:#f1f7f3;border:1px dashed #b9d6c4;border-radius:9px;padding:10px;text-align:center;font-size:.83rem;font-weight:700;color:#147a43;margin-bottom:10px;">🔒 Faça login com Google para ver o valor</div><button class="btn-green" style="width:100%" onclick="loginGoogle()">Entrar com Google</button></div></div>';
    if (!liberado) return '<div class="card"><img src="' + s.img + '"><div class="card-body"><div class="card-title">' + s.nome + '</div><div class="card-desc">' + s.desc + '</div><div class="card-time">🕒 ' + s.tempo + '</div><div style="background:#fff8eb;border:1px dashed #e6c68a;border-radius:9px;padding:10px;text-align:center;font-size:.83rem;font-weight:700;color:#8a5a00;">' + (tipoConta === "Pessoa Física" ? "📍 Informe seu CEP acima para ver o valor" : "🏢 Consulte o CNPJ acima para ver o valor") + '</div></div></div>';
    return '<div class="card"><img src="' + s.img + '"><div class="card-body"><div class="card-title">' + s.nome + '</div><div class="card-desc">' + s.desc + '</div><div class="card-time">🕒 ' + s.tempo + '</div><div class="card-price-row"><span class="price">' + brl(s.preco) + '</span><div class="qty"><button onclick="altQtd(\'' + s.id + '\',-1)">-</button><span id="q-' + s.id + '">' + q + '</span><button onclick="altQtd(\'' + s.id + '\',1)">+</button></div></div><button class="btn-green" style="width:100%" onclick="addCart(\'' + s.id + '\')">+ Adicionar ao carrinho</button></div></div>';
  }).join("");
}

window.altQtd = (id, d) => { qtds[id] = Math.max(1, (qtds[id] || 1) + d); document.getElementById("q-" + id).textContent = qtds[id]; };
window.addCart = id => {
  const s = SERVICOS.find(x => x.id === id), unit = Math.round(s.preco * FATORES[regiao]), q = qtds[id] || 1;
  const ex = carrinho.find(i => i.id === id && i.regiao === regiao);
  if (ex) ex.qtd += q; else carrinho.push({ id: s.id, nome: s.nome, preco: unit, qtd: q, regiao });
  localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho));
  document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
  abrirCarrinho();
};

window.abrirCarrinho = () => {
  const list = document.getElementById("cart-items"), liberado = podeVerPreco();
  let tot = 0;
  list.innerHTML = carrinho.length === 0 ? '<p style="color:#566a5f;text-align:center;margin-top:40px;">Carrinho vazio.</p>' : carrinho.map((it, i) => {
    tot += it.preco * it.qtd;
    return '<div style="border:1px solid #e2ede6;border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center;"><div><b>' + it.nome + '</b><br><small>' + (liberado ? it.qtd + 'x ' + it.preco.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}) : '🔒 Informe login e CEP') + '</small></div><button onclick="remCart(' + i + ')" style="background:none;border:none;color:#c0392b;font-weight:700;cursor:pointer;">Remover</button></div>';
  }).join("");
  document.getElementById("cart-total").textContent = liberado ? tot.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}) : "🔒 Oculto";
  document.getElementById("cart-action").innerHTML = carrinho.length === 0 ? "" : (!liberado ? '<button class="btn-green" style="width:100%;padding:12px;" onclick="fecharCarrinho()">Complete Login e CEP/CNPJ acima</button>' : '<button class="btn-green" style="width:100%;padding:12px;" onclick="alert(\'Tudo validado! Próximo passo: Asaas + Agenda.\')">Pagar Agora (Asaas) e Agendar →</button>');
  document.getElementById("drawer-bg").classList.add("open");
};

window.remCart = i => { carrinho.splice(i, 1); localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho)); document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0); abrirCarrinho(); };
window.fecharCarrinho = () => document.getElementById("drawer-bg").classList.remove("open");

document.getElementById("sel-regiao").style.display = "none";
document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0);
renderCats();
atualizarBarraLocal();
renderServicos();
initAuth();











