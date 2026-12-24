async function buscarEmpresaPorCnpj(cnpjLimpo) {
  // 1ª tentativa: BrasilAPI
  try {
    const r1 = await fetch("https://brasilapi.com.br" + cnpjLimpo);
    if (r1.ok) {
      const e = await r1.json();
      return {
        razao: e.razao_social || e.nome_fantasia,
        end: (e.logradouro || "") + ", " + (e.numero || "S/N") + " - " + (e.bairro || "") + ", " + (e.municipio || "") + "/" + (e.uf || "") + " - CEP: " + (e.cep || "")
      };
    }
  } catch (err) {}

  // 2ª tentativa: CNPJ.ws
  try {
    const r2 = await fetch("https://cnpj.ws" + cnpjLimpo);
    if (r2.ok) {
      const e = await r2.json();
      const est = e.estabelecimento || {};
      return {
        razao: e.razao_social || est.nome_fantasia,
        end: (est.tipo_logradouro || "") + " " + (est.logradouro || "") + ", " + (est.numero || "S/N") + " - " + (est.bairro || "") + ", " + (est.cidade?.nome || "") + "/" + (est.estado?.sigla || "") + " - CEP: " + (est.cep || "")
      };
    }
  } catch (err) {}

  // 3ª tentativa: Minha Receita
  try {
    const r3 = await fetch("https://minhareceita.org" + cnpjLimpo);
    if (r3.ok) {
      const e = await r3.json();
      return {
        razao: e.razao_social || e.nome_fantasia,
        end: (e.logradouro || "") + ", " + (e.numero || "S/N") + " - " + (e.bairro || "") + ", " + (e.municipio || "") + "/" + (e.uf || "") + " - CEP: " + (e.cep || "")
      };
    }
  } catch (err) {}

  return null;
}
const REGIOES = {
  abcd: { nome: "ABC Paulista (SBC, Santo André, SCS, Diadema)", fator: 1.0 },
  capital: { nome: "São Paulo - Capital", fator: 1.1 },
  grande_sp: { nome: "Grande SP / Litoral / Interior", fator: 1.25 }
};

let regiao = localStorage.getItem("herbo_regiao") || "abcd";
let modoEmpresa = false;
let empresa = JSON.parse(localStorage.getItem("herbo_empresa") || "null");
let carrinho = JSON.parse(localStorage.getItem("herbo_carrinho") || "[]");
let busca = "";

const ITENS = [
  // MAIS AGENDADOS (9 itens principais)
  { top: true, shield: false, nome: "Limpeza de Sofá", img: "midia/sofas.jpg", opcoes: [{ nome: "Sofá 2 Lugares", preco: 189 }, { nome: "Sofá 3 Lugares / Retrátil", preco: 239 }, { nome: "Sofá de Canto / L", preco: 319 }] },
  { top: true, shield: true, nome: "Impermeabilização de Sofá", img: "midia/impermeabilizacao.jpg", opcoes: [{ nome: "Sofá até 2 Lugares", preco: 349 }, { nome: "Sofá 3 Lugares", preco: 429 }, { nome: "Sofá de Canto / L", preco: 549 }] },
  { top: true, shield: false, nome: "Limpeza de Tapete", img: "midia/tapetes.jpg", opcoes: [{ nome: "Tapete até 5 m²", preco: 149 }, { nome: "Tapete até 8 m²", preco: 249 }] },
  { top: true, shield: false, nome: "Limpeza de Poltrona", img: "midia/cadeiras-e-poltronas-01-depois.jpg", opcoes: [{ nome: "Poltrona Fixa", preco: 99 }, { nome: "Poltrona Reclinável / Papai", preco: 129 }] },
  { top: true, shield: false, nome: "Limpeza de Cadeira", img: "midia/cadeiras-e-poltronas-11-depois.jpg", opcoes: [{ nome: "Cadeira Estofada (unid.)", preco: 35 }, { nome: "Cadeira Escritório", preco: 30 }] },
  { top: true, shield: true, nome: "Impermeabilização de Cadeira", img: "midia/impermeabilizacao-01-depois.jpg", opcoes: [{ nome: "Cadeira Estofada (unid.)", preco: 49 }] },
  { top: true, shield: false, nome: "Limpeza de Colchão", img: "midia/colchoes.jpg", opcoes: [{ nome: "Colchão Solteiro", preco: 149 }, { nome: "Colchão Casal", preco: 189 }, { nome: "Colchão Queen / King", preco: 249 }] },
  { top: true, shield: false, nome: "Limpeza de Cortina / Persiana", img: "midia/cortinas.jpg", opcoes: [{ nome: "Cortina no Trilho", preco: 169 }, { nome: "Persiana Rolô / Romana", preco: 149 }] },
  { top: true, shield: false, nome: "Limpeza de Automóvel", img: "midia/automotivo.jpg", opcoes: [{ nome: "Bancos do Carro", preco: 249 }, { nome: "Higienização Interna Completa", preco: 399 }] },

  // TODOS OS ITENS EXTRAS (iguais aos da imagem)
  { top: false, shield: true, nome: "Impermeabilização de Colchão", img: "midia/impermeabilizacao-02-depois.jpg", opcoes: [{ nome: "Colchão Solteiro", preco: 189 }, { nome: "Colchão Casal", preco: 249 }, { nome: "Colchão Queen / King", preco: 299 }] },
  { top: false, shield: true, nome: "Impermeabilização de Poltrona", img: "midia/impermeabilizacao-com.jpg", opcoes: [{ nome: "Poltrona Fixa", preco: 159 }, { nome: "Poltrona Reclinável", preco: 199 }] },
  { top: false, shield: false, nome: "Limpeza de Box (Base)", img: "midia/antes-depois-colchao-depois.jpg", opcoes: [{ nome: "Base Box Solteiro", preco: 99 }, { nome: "Base Box Casal / Queen", preco: 129 }] },
  { top: false, shield: false, nome: "Limpeza de Cabeceira", img: "midia/colchoes-07-depois.jpg", opcoes: [{ nome: "Cabeceira Estofada Casal", preco: 129 }, { nome: "Cabeceira Estofada Queen/King", preco: 159 }] },
  { top: false, shield: false, nome: "Limpeza de Longarina", img: "midia/escritorio.jpg", opcoes: [{ nome: "Longarina 3 Lugares", preco: 99 }, { nome: "Longarina 4 Lugares", preco: 129 }] },
  { top: false, shield: false, nome: "Limpeza de Recamier", img: "midia/sofas-e-almofadas-04-depois.jpg", opcoes: [{ nome: "Recamier / Calçadeira", preco: 119 }] },
  { top: false, shield: false, nome: "Limpeza de Canto Alemão", img: "midia/sofas-e-almofadas-07-depois.jpg", opcoes: [{ nome: "Canto Alemão até 2,5m", preco: 199 }, { nome: "Canto Alemão acima de 2,5m", preco: 259 }] },
  { top: false, shield: false, nome: "Limpeza de Travesseiro", img: "midia/colchoes-04-depois.jpg", opcoes: [{ nome: "Par de Travesseiros", preco: 49 }] },
  { top: false, shield: false, nome: "Limpeza de Banqueta", img: "midia/cadeiras-e-poltronas-02-depois.jpg", opcoes: [{ nome: "Banqueta Estofada (unid.)", preco: 35 }] },
  { top: false, shield: false, nome: "Limpeza de Chaise Longue", img: "midia/sofas-e-almofadas-11-depois.jpg", opcoes: [{ nome: "Chaise Longue", preco: 149 }] },
  { top: false, shield: false, nome: "Limpeza de Futton", img: "midia/sofas-e-almofadas-14-depois.jpg", opcoes: [{ nome: "Futton / Almofadão", preco: 119 }] },
  { top: false, shield: false, nome: "Limpeza de Namoradeira", img: "midia/sofas-e-almofadas-02-depois.jpg", opcoes: [{ nome: "Namoradeira 2 Lugares", preco: 149 }] },
  { top: false, shield: false, nome: "Limpeza de Bebê Conforto / Carrinho", img: "midia/01-peca-do-cliente.jpg", opcoes: [{ nome: "Bebê Conforto", preco: 79 }, { nome: "Carrinho de Bebê", preco: 99 }] },
  { top: false, shield: false, nome: "Limpeza de Bichinho de Pelúcia", img: "midia/pets.jpg", opcoes: [{ nome: "Pelúcia Média / Grande", preco: 49 }] },
  { top: false, shield: false, nome: "Limpeza de Puff", img: "midia/sofas-e-almofadas-05-depois.jpg", opcoes: [{ nome: "Puff Pequeno / Médio", preco: 59 }, { nome: "Puff Grande / Baú", preco: 89 }] },
  { top: false, shield: false, nome: "Limpeza de Van / Utilitário", img: "midia/interiores-de-carro-01-depois.jpg", opcoes: [{ nome: "Bancos Van / Utilitário", preco: 389 }] },
  { top: false, shield: false, nome: "Limpeza de Carpete", img: "midia/carpete.jpg", opcoes: [{ nome: "Carpete por Ambiente", preco: 249 }] }
];
function brl(v) { return Math.round(v * REGIOES[regiao].fator).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }

function iniciarLoja() {
  const st = document.createElement("style");
  st.textContent = "body{background:#f8fbf9!important;color:#1b2e23!important;margin:0;padding-bottom:80px!important}header{background:#fff!important;border-bottom:1px solid #e6efe9!important;position:sticky;top:0;z-index:100}header .wrap{max-width:1260px;display:flex;align-items:center;gap:14px;justify-content:space-between;padding:12px 20px}.hc-in{padding:10px 14px;border:1px solid #dce7e0;border-radius:10px;font-size:.92rem;background:#fff;color:#1b2e23}.hc-box{max-width:1260px;margin:0 auto;padding:20px}.hc-pills{display:inline-flex;background:#eaf3ed;padding:4px;border-radius:999px;margin-bottom:18px}.hc-pill{border:none;background:transparent;padding:8px 18px;border-radius:999px;font-weight:700;cursor:pointer;color:#3d5246}.hc-pill.on{background:#1ea861;color:#fff!important}.hc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:15px;margin-bottom:32px}.hc-card{background:#fff;border:1px solid #e4ede7;border-radius:14px;padding:12px;position:relative;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;transition:.15s;box-shadow:0 2px 8px rgba(0,0,0,.02)}.hc-card:hover{border-color:#1ea861;transform:translateY(-2px)}.hc-card img{width:100%;height:112px;object-fit:cover;border-radius:10px;margin-bottom:10px}.hc-btn{width:100%;background:#26b86d;color:#fff!important;border:none;padding:8px 12px;border-radius:999px;font-weight:700;font-size:.84rem;cursor:pointer}.hc-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}.hc-md{background:#fff;border-radius:16px;max-width:460px;width:100%;padding:24px}.hc-op{border:1px solid #dce7e0;border-radius:10px;padding:12px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px}.hc-bar{position:fixed;bottom:0;left:0;right:0;background:#fff;border-top:2px solid #26b86d;padding:12px 20px;z-index:990;display:none}.hc-bar.on{display:block}.wa{display:none!important}";
  document.head.appendChild(st);

  const header = document.querySelector("header");
  const sec1 = document.querySelector("section");
  if (!header) return;

  const hw = header.querySelector(".wrap");
  const logo = hw.querySelector(".logo");
  hw.textContent = "";
  if (logo) hw.appendChild(logo);

  const sInp = document.createElement("input");
  sInp.className = "hc-in";
  sInp.style.cssText = "flex:1;max-width:480px;";
  sInp.placeholder = "O que você quer limpar hoje? 🔍";
  sInp.oninput = (e) => { busca = e.target.value.toLowerCase(); render(); };

  const locBtn = document.createElement("button");
  locBtn.className = "hc-in";
  locBtn.style.cssText = "font-weight:700;cursor:pointer;";
  locBtn.textContent = "📍 " + REGIOES[regiao].nome;
  locBtn.onclick = () => {
    const k = Object.keys(REGIOES);
    regiao = k[(k.indexOf(regiao) + 1) % k.length];
    localStorage.setItem("herbo_regiao", regiao);
    locBtn.textContent = "📍 " + REGIOES[regiao].nome;
  };
  hw.append(sInp, locBtn);

  const sec = document.createElement("section");
  const box = document.createElement("div");
  box.className = "hc-box";

  const pills = document.createElement("div");
  pills.className = "hc-pills";
  const bCasa = document.createElement("button");
  bCasa.className = "hc-pill on";
  bCasa.textContent = "Para Casa";
  const bEmp = document.createElement("button");
  bEmp.className = "hc-pill";
  bEmp.textContent = "Para Empresa";
  bCasa.onclick = () => { modoEmpresa = false; bCasa.classList.add("on"); bEmp.classList.remove("on"); renderCnpj(); };
  bEmp.onclick = () => { modoEmpresa = true; bEmp.classList.add("on"); bCasa.classList.remove("on"); renderCnpj(); };
  pills.append(bCasa, bEmp);

  const cnpjHost = document.createElement("div");
  cnpjHost.id = "hc-cnpj";

  const t1 = document.createElement("h2");
  t1.textContent = "Mais agendados";
  const g1 = document.createElement("div");
  g1.className = "hc-grid";
  g1.id = "hc-g1";

  const t2 = document.createElement("h2");
  t2.textContent = "Todos os itens";
  const g2 = document.createElement("div");
  g2.className = "hc-grid";
  g2.id = "hc-g2";

  box.append(pills, cnpjHost, t1, g1, t2, g2);
  sec.appendChild(box);
  if (sec1) sec1.replaceWith(sec);
  else header.insertAdjacentElement("afterend", sec);

  renderCnpj();
  render();
  renderBar();
}

function renderCnpj() {
  const h = document.getElementById("hc-cnpj");
  if (!h) return;
  h.textContent = "";
  if (!modoEmpresa) return;
  const card = document.createElement("div");
  card.style.cssText = "background:#fff;border:1px solid #cbe0d3;border-radius:12px;padding:16px;margin-bottom:20px;";
  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;";
  const inp = document.createElement("input");
  inp.className = "hc-in";
  inp.style.flex = "1";
  inp.placeholder = "Digite o CNPJ da empresa (14 números)";
  if (empresa) inp.value = empresa.cnpj;
  const btn = document.createElement("button");
  btn.className = "hc-btn";
  btn.style.width = "auto";
  btn.textContent = "Consultar CNPJ";
  const info = document.createElement("div");
  info.style.cssText = "margin-top:8px;font-weight:700;font-size:.9rem;";
  if (empresa) info.textContent = "✓ " + empresa.razao + " | 📍 " + empresa.end;
  btn.onclick = async () => {
    const c = inp.value.replace(/\D/g, "");
    if (c.length !== 14) { info.textContent = "Digite 14 números."; return; }
    info.textContent = "Consultando...";
    try {
      const r = await fetch("https://brasilapi.com.br" + c);
      const e = await r.json();
      const end = (e.logradouro || "") + ", " + (e.numero || "S/N") + " - " + (e.bairro || "") + ", " + (e.municipio || "");
      empresa = { cnpj: c, razao: e.razao_social, end };
      localStorage.setItem("herbo_empresa", JSON.stringify(empresa));
      info.textContent = "✓ " + e.razao_social + " | 📍 " + end;
    } catch (err) { info.textContent = "CNPJ não encontrado."; }
  };
  row.append(inp, btn);
  card.append(row, info);
  h.appendChild(card);
}

function render() {
  const g1 = document.getElementById("hc-g1");
  const g2 = document.getElementById("hc-g2");
  if (!g1 || !g2) return;
  g1.textContent = "";
  g2.textContent = "";
  ITENS.filter(i => !busca || i.nome.toLowerCase().includes(busca)).forEach(item => {
    const mk = () => {
      const c = document.createElement("div");
      c.className = "hc-card";
      if (item.shield) {
        const s = document.createElement("span");
        s.style.cssText = "position:absolute;top:10px;right:10px;background:#eef7f1;border:1px solid #cde3d5;border-radius:8px;padding:3px 6px;";
        s.textContent = "🛡️";
        c.appendChild(s);
      }
      const img = document.createElement("img");
      img.src = item.img;
      const row = document.createElement("div");
      row.style.cssText = "display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;font-weight:700;font-size:.86rem;color:#1ea861;gap:4px;";
      row.textContent = item.nome + " ⭐ 5";
      const btn = document.createElement("button");
      btn.className = "hc-btn";
      btn.textContent = "Ver valores";
      c.append(img, row, btn);
      c.onclick = () => abrirModal(item);
      return c;
    };
    if (item.top) g1.appendChild(mk());
    g2.appendChild(mk());
  });
}

function abrirModal(item) {
  if (modoEmpresa && !empresa) { alert("Consulte o CNPJ da empresa antes."); return; }
  const bg = document.createElement("div");
  bg.className = "hc-bg";
  bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
  const md = document.createElement("div");
  md.className = "hc-md";
  const h = document.createElement("h3");
  h.textContent = item.nome;
  md.appendChild(h);
  item.opcoes.forEach(op => {
    const r = document.createElement("div");
    r.className = "hc-op";
    const t = document.createElement("div");
    t.textContent = op.nome + " — " + brl(op.preco);
    t.style.fontWeight = "700";
    const b = document.createElement("button");
    b.className = "hc-btn";
    b.style.width = "auto";
    b.textContent = "+ Contratar";
    b.onclick = () => {
      carrinho.push({ nome: item.nome + " (" + op.nome + ")", preco: Math.round(op.preco * REGIOES[regiao].fator) });
      localStorage.setItem("herbo_carrinho", JSON.stringify(carrinho));
      renderBar();
      bg.remove();
    };
    r.append(t, b);
    md.appendChild(r);
  });
  bg.appendChild(md);
  document.body.appendChild(bg);
}

function renderBar() {
  let bar = document.getElementById("hc-bar");
  if (!bar) { bar = document.createElement("div"); bar.id = "hc-bar"; bar.className = "hc-bar"; document.body.appendChild(bar); }
  if (carrinho.length === 0) { bar.classList.remove("on"); return; }
  bar.classList.add("on");
  bar.textContent = "";
  const tot = carrinho.reduce((a, b) => a + b.preco, 0);
  const w = document.createElement("div");
  w.style.cssText = "max-width:1260px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;font-weight:800;";
  w.textContent = "🛒 " + carrinho.length + " serviço(s) • Total: " + tot.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const btn = document.createElement("button");
  btn.className = "hc-btn";
  btn.style.width = "auto";
  btn.textContent = "Pagar Agora e Agendar →";
  btn.onclick = () => alert("Vitrine com todos os 26 itens pronta! Próximo passo: Asaas + Agenda.");
  w.appendChild(btn);
  bar.appendChild(w);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarLoja);
else iniciarLoja();

