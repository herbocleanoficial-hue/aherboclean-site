const FATORES = { abcd: 1.0, capital: 1.1, grande_sp: 1.25 };
let regiao = localStorage.getItem("herbo_regiao") || "abcd";
let tipoConta = "Pessoa Física";
let catAtual = "Todos";
let carrinho = JSON.parse(localStorage.getItem("herbo_carrinho") || "[]");
let empresa = JSON.parse(localStorage.getItem("herbo_empresa") || "null");
let userLogado = null;
let sb = null;
const qtds = {};

const CATS = ["Todos", "Sofás", "Colchões", "Cadeiras", "Poltronas", "Tapetes", "Bancos automotivos", "Impermeabilização"];
const SERVICOS = [
  { id: "cad", cat: "Cadeiras", nome: "Higienização de cadeira estofada", desc: "Assento e encosto de cadeiras de jantar ou escritório. Valor por unidade.", tempo: "20 min", preco: 35, img: "midia/cadeiras-e-poltronas-11-depois.jpg" },
  { id: "tap5", cat: "Tapetes", nome: "Higienização de tapete até 5 m²", desc: "Limpeza profunda de tapetes de fibras naturais ou sintéticas.", tempo: "45 min", preco: 149, img: "midia/tapetes.jpg" },
  { id: "col1", cat: "Colchões", nome: "Higienização de colchão de solteiro", desc: "Extração e sanitização dos dois lados, eliminando ácaros e manchas.", tempo: "45 min", preco: 149, img: "midia/colchoes.jpg" },
  { id: "aut1", cat: "Bancos automotivos", nome: "Higienização de bancos de carro", desc: "Todos os bancos do veículo em tecido ou couro com hidratação.", tempo: "2h", preco: 249, img: "midia/automotivo.jpg" },
  { id: "sof2", cat: "Sofás", nome: "Higienização de sofá 2 lugares", desc: "Limpeza profunda por extração em toda a estrutura, encosto e almofadas.", tempo: "1h", preco: 189, img: "midia/sofas.jpg" },
  { id: "imp2", cat: "Impermeabilização", nome: "Impermeabilização de sofá até 2 lugares", desc: "Proteção contra líquidos e manchas sem alterar o toque do tecido.", tempo: "1h", preco: 349, img: "midia/impermeabilizacao.jpg" },
  { id: "pol1", cat: "Poltronas", nome: "Higienização de poltrona", desc: "Poltronas fixas ou decorativas, valor por unidade.", tempo: "40 min", preco: 99, img: "midia/cadeiras-e-poltronas-01-depois.jpg" },
  { id: "aut2", cat: "Bancos automotivos", nome: "Higienização interna completa de carro", desc: "Bancos, teto, carpetes e laterais das portas.", tempo: "3h 30min", preco: 399, img: "midia/interiores-de-carro-01-depois.jpg" },
  { id: "col2", cat: "Colchões", nome: "Higienização de colchão de casal", desc: "Extração profunda dos dois lados do colchão.", tempo: "1h", preco: 189, img: "midia/antes-depois-colchao-depois.jpg" },
  { id: "pol2", cat: "Poltronas", nome: "Higienização de poltrona reclinável", desc: "Poltronas do papai e reclináveis, valor por unidade.", tempo: "50 min", preco: 129, img: "midia/cadeiras-e-poltronas-04-depois.jpg" },
  { id: "imp3", cat: "Impermeabilização", nome: "Impermeabilização de colchão de casal", desc: "Proteção hidrorepelente para colchões de casal.", tempo: "1h", preco: 249, img: "midia/impermeabilizacao-02-depois.jpg" },
  { id: "tap8", cat: "Tapetes", nome: "Higienização de tapete até 8 m²", desc: "Limpeza técnica para tapetes grandes.", tempo: "1h 10min", preco: 249, img: "midia/tapetes-e-carpetes-01-depois.jpg" },
  { id: "sof3", cat: "Sofás", nome: "Higienização de sofá 3 lugares", desc: "Limpeza profunda por extração para sofás maiores ou retráteis.", tempo: "1h 30min", preco: 239, img: "midia/antes-depois-sofa-depois.jpg" },
  { id: "col3", cat: "Colchões", nome: "Higienização de colchão queen ou king", desc: "Para colchões queen e king size.", tempo: "1h 20min", preco: 249, img: "midia/colchoes-07-depois.jpg" },
  { id: "sofc", cat: "Sofás", nome: "Higienização de sofá de canto", desc: "Para sofás em L ou de canto até 5 lugares.", tempo: "2h", preco: 319, img: "midia/sofa-01.jpg" }
];

function brl(v) { return Math.round(v * FATORES[regiao]).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }

async function iniciarAuth() {
  try {
    if (window.supabase && window.HERBO_CFG && window.HERBO_CFG.key) {
      sb = window.supabase.createClient(window.HERBO_CFG.url, window.HERBO_CFG.key);
      const { data: { user } } = await sb.auth.getUser();
      userLogado = user;
      if (user) {
        const isAdm = user.email.toLowerCase() === window.HERBO_CFG.admin.toLowerCase();
        const area = document.getElementById("auth-area");
        area.innerHTML = (isAdm ? '<a href="admin.html" class="btn-green">👑 Painel Admin</a> ' : '') +
          '<button class="btn-outline" onclick="sairGoogle()">👤 ' + (user.user_metadata?.full_name || user.email).split(" ")[0] + ' (Sair)</button>';
        renderizarServicos(); await sb.from("perfis").upsert({ id: user.id, email: user.email, nome: user.user_metadata?.full_name || user.email, tipo_conta: tipoConta, cnpj: empresa?.cnpj || null, razao_social: empresa?.razao || null, endereco: empresa?.end || null });
      }
    }
  } catch (e) {}
}

window.loginGoogle = () => {
  if (!sb) return alert("Configure a chave do Supabase no config.js.");
  sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href } });
};

window.sairGoogle = async () => { if (sb) await sb.auth.signOut(); location.reload(); };

window.mudarTipo = (t) => {
  tipoConta = t;
  document.getElementById("btn-pf").classList.toggle("active", t === "Pessoa Física");
  document.getElementById("btn-pj").classList.toggle("active", t === "Empresas");
  document.getElementById("cnpj-box").classList.toggle("show", t === "Empresas");
  if (empresa) document.getElementById("cnpj-status").textContent = "✓ " + empresa.razao + " | 📍 " + empresa.end;
};

window.mudarRegiao = (r) => { regiao = r; localStorage.setItem("herbo_regiao", r); renderizarServicos(); };

window.consultarCnpj = async () => {
  const c = document.getElementById("cnpj-inp").value.replace(/\D/g, "");
  const st = document.getElementById("cnpj-status");
  if (c.length !== 14) { st.textContent = "Digite 14 números."; return; }
  st.textContent = "Consultando Receita Federal...";
  for (const u of [["https:/", "brasilapi.com.br", "api", "cnpj", "v1", c].join("/"), ["https:/", "publica.cnpj.ws", "cnpj", c].join("/"), ["https:/", "minhareceita.org", c].join("/")]) {
    try {
      const r = await fetch(u); if (!r.ok) continue;
      const d = await r.json();
      const razao = d.razao_social || d.nome_fantasia || d.estabelecimento?.nome_fantasia;
      if (razao) {
        const end = d.estabelecimento ? (d.estabelecimento.logradouro + ", " + d.estabelecimento.numero) : (d.logradouro + ", " + d.numero + " - " + d.municipio);
        empresa = { cnpj: c, razao, end };
        localStorage.setItem("herbo_empresa", JSON.stringify(empresa));
        st.textContent = "✓ " + razao + " | 📍 " + end;
        return;
      }
    } catch (e) {}
  }
  st.textContent = "CNPJ não encontrado.";
};

function renderizarCats() {
  const box = document.getElementById("cats-row");
  box.innerHTML = CATS.map(c => '<button class="cat-pill ' + (c === catAtual ? 'active' : '') + '" onclick="filtrarCat(\'' + c + '\')">' + c + '</button>').join("");
}

window.filtrarCat = (c) => { catAtual = c; renderizarCats(); renderizarServicos(); };

function renderizarServicos() {
  const grid = document.getElementById("services-grid");
  const lista = catAtual === "Todos" ? SERVICOS : SERVICOS.filter(s => s.cat === catAtual);
  grid.innerHTML = lista.map(s => {
    const q = qtds[s.id] || 1;
    if (!userLogado) {
      return '<div class="card"><img src="' + s.img + '" alt="' + s.nome + '"><div class="card-body"><div class="card-title">' + s.nome + '</div><div class="card-desc">' + s.desc + '</div><div class="card-time">🕒 Duração estimada: ' + s.tempo + '</div><div style="background:#f1f7f3;border:1px dashed #b9d6c4;border-radius:9px;padding:10px;text-align:center;font-size:.84rem;font-weight:700;color:#147a43;margin-bottom:10px;">🔒 Faça login com Google para ver o valor</div><button class="btn-green" style="width:100%" onclick="loginGoogle()">Entrar com Google</button></div></div>';
    }
    return '<div class="card"><img src="' + s.img + '" alt="' + s.nome + '"><div class="card-body"><div class="card-title">' + s.nome + '</div><div class="card-desc">' + s.desc + '</div><div class="card-time">🕒 Duração estimada: ' + s.tempo + '</div><div class="card-price-row"><span class="price">' + brl(s.preco) + '</span><div class="qty"><button onclick="altQtd(\'' + s.id + '\',-1)">-</button><span id="q-' + s.id + '">' + q + '</span><button onclick="altQtd(\'' + s.id + '\',1)">+</button></div></div><button class="btn-green" style="width:100%" onclick="addCart(\'' + s.id + '\')">+ Adicionar ao carrinho</button></div></div>';
  }).join("");
}

window.altQtd = (id, d) => { qtds[id] = Math.max(1, (qtds[id] || 1) + d); document.getElementById("q-" + id).textContent = qtds[id]; };

window.addCart = (id) => {
  const s = SERVICOS.find(x => x.id === id);
  const unit = Math.round(s.preco * FATORES[regiao]);
  const q = qtds[id] || 1;
  const ex = carrinho.find(i => i.id === id && i.regiao === regiao);
  if (ex) ex.qtd += q; else carrinho.push({ id: s.id, nome: s.nome, preco: unit, qtd: q, regiao });
  localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho));
  atualizarBadge();
  abrirCarrinho();
};

function atualizarBadge() { document.getElementById("cart-count").textContent = carrinho.reduce((a, b) => a + b.qtd, 0); }

window.abrirCarrinho = () => {
  const list = document.getElementById("cart-items");
  let tot = 0;
  if (carrinho.length === 0) {
    list.innerHTML = '<p style="color:#566a5f;text-align:center;margin-top:40px;">Seu carrinho está vazio.</p>';
  } else {
    list.innerHTML = carrinho.map((it, i) => {
      tot += it.preco * it.qtd; if (!userLogado) return "<div style=\"border:1px solid #e2ede6;border-radius:10px;padding:10px;\"><b>" + it.nome + "</b><br><small>🔒 Faça login para ver o valor</small></div>";
      return '<div style="border:1px solid #e2ede6;border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center;"><div><b>' + it.nome + '</b><br><small>' + it.qtd + 'x ' + it.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) + '</small></div><button onclick="remCart(' + i + ')" style="background:none;border:none;color:#c0392b;font-weight:700;cursor:pointer;">Remover</button></div>';
    }).join("");
  }
  document.getElementById("cart-total").textContent = userLogado ? tot.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "🔒 Oculto";
  const act = document.getElementById("cart-action");
  if (carrinho.length === 0) act.innerHTML = "";
  else if (!userLogado) act.innerHTML = '<button class="btn-green" style="width:100%;padding:12px;" onclick="loginGoogle()">🔒 Entrar com Google para Comprar</button>';
  else if (tipoConta === "Empresas" && !empresa) act.innerHTML = '<button class="btn-green" style="width:100%;padding:12px;" onclick="fecharCarrinho();alert(\'Preencha o CNPJ no topo primeiro.\')">🏢 Informe o CNPJ no topo primeiro</button>';
  else act.innerHTML = '<button class="btn-green" style="width:100%;padding:12px;" onclick="alert(\'Login Google OK! Próximo passo: Asaas + Agenda.\')">Pagar Agora (Asaas) e Agendar →</button>';
  document.getElementById("drawer-bg").classList.add("open");
};

window.remCart = (i) => { carrinho.splice(i, 1); localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho)); atualizarBadge(); abrirCarrinho(); };
window.fecharCarrinho = () => document.getElementById("drawer-bg").classList.remove("open");

document.getElementById("sel-regiao").value = regiao;
atualizarBadge();
renderizarCats();
renderizarServicos();
iniciarAuth();