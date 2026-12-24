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
  { top: true, shield: false, tipo: "sofa", nome: "Limpeza de Sofá", opcoes: [{ nome: "Sofá 2 Lugares", preco: 189 }, { nome: "Sofá 3 Lugares / Retrátil", preco: 239 }, { nome: "Sofá de Canto / L", preco: 319 }] },
  { top: true, shield: true, tipo: "sofa", nome: "Impermeabilização de Sofá", opcoes: [{ nome: "Sofá até 2 Lugares", preco: 349 }, { nome: "Sofá 3 Lugares", preco: 429 }, { nome: "Sofá de Canto / L", preco: 549 }] },
  { top: true, shield: false, tipo: "tapete", nome: "Limpeza de Tapete", opcoes: [{ nome: "Tapete até 5 m²", preco: 149 }, { nome: "Tapete até 8 m²", preco: 249 }] },
  { top: true, shield: false, tipo: "poltrona", nome: "Limpeza de Poltrona", opcoes: [{ nome: "Poltrona Fixa", preco: 99 }, { nome: "Poltrona Reclinável / Papai", preco: 129 }] },
  { top: true, shield: false, tipo: "cadeira", nome: "Limpeza de Cadeira", opcoes: [{ nome: "Cadeira Estofada (unid.)", preco: 35 }, { nome: "Cadeira Escritório", preco: 30 }] },
  { top: true, shield: true, tipo: "cadeira", nome: "Impermeabilização de Cadeira", opcoes: [{ nome: "Cadeira Estofada (unid.)", preco: 49 }] },
  { top: true, shield: false, tipo: "colchao", nome: "Limpeza de Colchão", opcoes: [{ nome: "Colchão Solteiro", preco: 149 }, { nome: "Colchão Casal", preco: 189 }, { nome: "Colchão Queen / King", preco: 249 }] },
  { top: true, shield: false, tipo: "cortina", nome: "Limpeza de Cortina / Persiana", opcoes: [{ nome: "Cortina no Trilho", preco: 169 }, { nome: "Persiana Rolô / Romana", preco: 149 }] },
  { top: true, shield: false, tipo: "carro", nome: "Limpeza de Automóvel", opcoes: [{ nome: "Bancos do Carro", preco: 249 }, { nome: "Interna Completa", preco: 399 }] },
  { top: false, shield: true, tipo: "colchao", nome: "Impermeabilização de Colchão", opcoes: [{ nome: "Colchão Solteiro", preco: 189 }, { nome: "Colchão Casal", preco: 249 }, { nome: "Colchão Queen / King", preco: 299 }] },
  { top: false, shield: true, tipo: "poltrona", nome: "Impermeabilização de Poltrona", opcoes: [{ nome: "Poltrona Fixa", preco: 159 }, { nome: "Poltrona Reclinável", preco: 199 }] },
  { top: false, shield: false, tipo: "colchao", nome: "Limpeza de Box (Base)", opcoes: [{ nome: "Base Box Solteiro", preco: 99 }, { nome: "Base Box Casal / Queen", preco: 129 }] },
  { top: false, shield: false, tipo: "colchao", nome: "Limpeza de Cabeceira", opcoes: [{ nome: "Cabeceira Estofada Casal", preco: 129 }, { nome: "Cabeceira Queen / King", preco: 159 }] },
  { top: false, shield: false, tipo: "sofa", nome: "Limpeza de Longarina", opcoes: [{ nome: "Longarina 3 Lugares", preco: 99 }, { nome: "Longarina 4 Lugares", preco: 129 }] },
  { top: false, shield: false, tipo: "sofa", nome: "Limpeza de Recamier", opcoes: [{ nome: "Recamier / Calçadeira", preco: 119 }] },
  { top: false, shield: false, tipo: "sofa", nome: "Limpeza de Canto Alemão", opcoes: [{ nome: "Canto Alemão até 2,5m", preco: 199 }, { nome: "Canto Alemão acima de 2,5m", preco: 259 }] },
  { top: false, shield: false, tipo: "puff", nome: "Limpeza de Travesseiro", opcoes: [{ nome: "Par de Travesseiros", preco: 49 }] },
  { top: false, shield: false, tipo: "cadeira", nome: "Limpeza de Banqueta", opcoes: [{ nome: "Banqueta Estofada (unid.)", preco: 35 }] },
  { top: false, shield: false, tipo: "poltrona", nome: "Limpeza de Chaise Longue", opcoes: [{ nome: "Chaise Longue", preco: 149 }] },
  { top: false, shield: false, tipo: "puff", nome: "Limpeza de Futton", opcoes: [{ nome: "Futton / Almofadão", preco: 119 }] },
  { top: false, shield: false, tipo: "sofa", nome: "Limpeza de Namoradeira", opcoes: [{ nome: "Namoradeira 2 Lugares", preco: 149 }] },
  { top: false, shield: false, tipo: "carro", nome: "Limpeza de Bebê Conforto / Carrinho", opcoes: [{ nome: "Bebê Conforto", preco: 79 }, { nome: "Carrinho de Bebê", preco: 99 }] },
  { top: false, shield: false, tipo: "puff", nome: "Limpeza de Bichinho de Pelúcia", opcoes: [{ nome: "Pelúcia Média / Grande", preco: 49 }] },
  { top: false, shield: false, tipo: "puff", nome: "Limpeza de Puff", opcoes: [{ nome: "Puff Pequeno / Médio", preco: 59 }, { nome: "Puff Grande / Baú", preco: 89 }] },
  { top: false, shield: false, tipo: "carro", nome: "Limpeza de Van / Utilitário", opcoes: [{ nome: "Bancos Van / Utilitário", preco: 389 }] },
  { top: false, shield: false, tipo: "tapete", nome: "Limpeza de Carpete", opcoes: [{ nome: "Carpete por Ambiente", preco: 249 }] }
];

function criarIcone(t) {
  const ns = ["http:/", "www.w3.org", "2000", "svg"].join("/");
  const s = document.createElementNS(ns, "svg");
  s.setAttribute("viewBox", "0 0 120 75");
  s.style.cssText = "width:100%;height:86px;display:block;margin:4px auto 8px;";
  const el = (g, a) => {
    const o = document.createElementNS(ns, g);
    Object.keys(a).forEach(k => o.setAttribute(k, a[k]));
    o.setAttribute("stroke", "#1b3326");
    o.setAttribute("stroke-width", "2.2");
    o.setAttribute("stroke-linecap", "round");
    o.setAttribute("stroke-linejoin", "round");
    if (!a.fill) o.setAttribute("fill", "#e8f5ed");
    s.appendChild(o);
  };
  if (t === "sofa") {
    el("rect", { x: "22", y: "20", width: "76", height: "25", rx: "6" });
    el("rect", { x: "14", y: "32", width: "12", height: "22", rx: "4", fill: "#fff" });
    el("rect", { x: "94", y: "32", width: "12", height: "22", rx: "4", fill: "#fff" });
    el("rect", { x: "26", y: "40", width: "68", height: "13", rx: "3", fill: "#d4eedd" });
  } else if (t === "poltrona") {
    el("rect", { x: "34", y: "16", width: "52", height: "26", rx: "8" });
    el("rect", { x: "26", y: "32", width: "12", height: "22", rx: "4", fill: "#fff" });
    el("rect", { x: "82", y: "32", width: "12", height: "22", rx: "4", fill: "#fff" });
    el("rect", { x: "38", y: "40", width: "44", height: "13", rx: "3", fill: "#d4eedd" });
  } else if (t === "cadeira") {
    el("rect", { x: "42", y: "12", width: "36", height: "22", rx: "5" });
    el("rect", { x: "38", y: "36", width: "44", height: "9", rx: "3", fill: "#d4eedd" });
    el("line", { x1: "44", y1: "45", x2: "42", y2: "64", fill: "none" });
    el("line", { x1: "76", y1: "45", x2: "78", y2: "64", fill: "none" });
  } else if (t === "colchao") {
    el("rect", { x: "20", y: "14", width: "80", height: "20", rx: "4", fill: "#fff" });
    el("rect", { x: "16", y: "34", width: "88", height: "18", rx: "4", fill: "#d4eedd" });
    el("rect", { x: "28", y: "22", width: "26", height: "10", rx: "3" });
    el("rect", { x: "66", y: "22", width: "26", height: "10", rx: "3" });
  } else if (t === "tapete") {
    el("polygon", { points: "26,24 94,24 106,52 14,52", fill: "#d4eedd" });
    el("polygon", { points: "34,30 86,30 94,46 26,46", fill: "#fff" });
  } else if (t === "cortina") {
    el("line", { x1: "16", y1: "14", x2: "104", y2: "14", fill: "none" });
    el("rect", { x: "22", y: "16", width: "28", height: "44", rx: "2", fill: "#d4eedd" });
    el("rect", { x: "70", y: "16", width: "28", height: "44", rx: "2", fill: "#d4eedd" });
  } else if (t === "carro") {
    el("path", { d: "M24 42 L32 24 H84 L94 42 H102 V54 H18 V42 Z", fill: "#d4eedd" });
    el("circle", { cx: "34", cy: "54", r: "7", fill: "#fff" });
    el("circle", { cx: "86", cy: "54", r: "7", fill: "#fff" });
  } else {
    el("rect", { x: "30", y: "24", width: "60", height: "28", rx: "10", fill: "#d4eedd" });
  }
  return s;
}

async function buscarCnpj(c) {
  const rotas = [
    ["https:/", "brasilapi.com.br", "api", "cnpj", "v1", c].join("/"),
    ["https:/", "publica.cnpj.ws", "cnpj", c].join("/"),
    ["https:/", "minhareceita.org", c].join("/")
  ];
  for (const u of rotas) {
    try {
      const r = await fetch(u);
      if (!r.ok) continue;
      const d = await r.json();
      if (d.estabelecimento) {
        const e = d.estabelecimento;
        return { razao: d.razao_social || e.nome_fantasia, end: (e.logradouro || "") + ", " + (e.numero || "S/N") + " - " + (e.bairro || "") };
      }
      if (d.razao_social || d.nome_fantasia) {
        return { razao: d.razao_social || d.nome_fantasia, end: (d.logradouro || "") + ", " + (d.numero || "S/N") + " - " + (d.bairro || "") + ", " + (d.municipio || "") };
      }
    } catch (e) {}
  }
  return null;
}

function brl(v) { return Math.round(v * REGIOES[regiao].fator).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }

function iniciarLoja() {
  const s = document.createElement("style");
s.textContent="html,body{background:#f6faf7!important;color:#12261c!important;margin:0;padding-bottom:80px!important}header{background:#fff!important;border-bottom:1px solid #dbe7df!important;position:sticky;top:0;z-index:100}header .wrap{max-width:1260px;display:flex;align-items:center;gap:14px;justify-content:space-between;padding:12px 20px}section,footer,.hero{background:#f6faf7!important;color:#12261c!important}.card,details,.badge{background:#fff!important;border:1px solid #d8e6dd!important;color:#12261c!important}.tabs span{background:#e8f3ec!important;color:#12261c!important;border:1px solid #cde0d4!important}h1,h2,h3,h4,p,span,li,summary,label,div,a{color:#12261c}.hc-in{padding:10px 14px;border:1px solid #cde0d4;border-radius:10px;font-size:.92rem;background:#fff;color:#12261c}.hc-box{max-width:1260px;margin:0 auto;padding:20px}.hc-pills{display:inline-flex;background:#e6f2ea;padding:4px;border-radius:999px;margin-bottom:18px}.hc-pill{border:none;background:transparent;padding:8px 18px;border-radius:999px;font-weight:700;cursor:pointer;color:#3d5246}.hc-pill.on{background:#1ea861!important;color:#fff!important}.hc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:15px;margin-bottom:32px}.hc-card{background:#fff!important;border:1px solid #dce8e0;border-radius:14px;padding:14px;position:relative;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.03)}.hc-card:hover{border-color:#1ea861;transform:translateY(-2px)}.hc-btn,.btn{width:100%;background:#1ea861!important;color:#fff!important;border:none!important;padding:9px 14px;border-radius:999px;font-weight:700;font-size:.85rem;cursor:pointer;text-decoration:none;display:inline-block;text-align:center}.hc-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}.hc-md{background:#fff!important;border-radius:16px;max-width:460px;width:100%;padding:24px}.hc-op{border:1px solid #dce7e0;border-radius:10px;padding:12px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px}.hc-bar{position:fixed;bottom:0;left:0;right:0;background:#fff!important;border-top:2px solid #1ea861;padding:12px 20px;z-index:990;display:none}.hc-bar.on{display:block}.wa{display:none!important}";document.head.appendChild(s);const h=document.querySelector("header"),c=document.querySelector("section");if(!h)return;const w=h.querySelector(".wrap"),l=w.querySelector(".logo");w.textContent="";l&&w.appendChild(l);const i=document.createElement("input");i.className="hc-in";i.style.cssText="flex:1;max-width:480px;";i.placeholder="O que você quer limpar hoje? 🔍";i.oninput=e=>{busca=e.target.value.toLowerCase();render()};const b=document.createElement("button");b.className="hc-in";b.style.cssText="font-weight:700;cursor:pointer;";b.textContent="📍 "+REGIOES[regiao].nome;b.onclick=()=>{const k=Object.keys(REGIOES);regiao=k[(k.indexOf(regiao)+1)%k.length];localStorage.setItem("herbo_regiao",regiao);b.textContent="📍 "+REGIOES[regiao].nome};w.append(i,b);const sec=document.createElement("section"),box=document.createElement("div");box.className="hc-box";const p=document.createElement("div");p.className="hc-pills";const bc=document.createElement("button");bc.className="hc-pill on";bc.textContent="Para Casa";const be=document.createElement("button");be.className="hc-pill";be.textContent="Para Empresa";bc.onclick=()=>{modoEmpresa=!1;bc.classList.add("on");be.classList.remove("on");renderCnpj()};be.onclick=()=>{modoEmpresa=!0;be.classList.add("on");bc.classList.remove("on");renderCnpj()};p.append(bc,be);const ch=document.createElement("div");ch.id="hc-cnpj";const t1=document.createElement("h2");t1.textContent="Mais agendados";const g1=document.createElement("div");g1.className="hc-grid";g1.id="hc-g1";const t2=document.createElement("h2");t2.textContent="Todos os itens";const g2=document.createElement("div");g2.className="hc-grid";g2.id="hc-g2";box.append(p,ch,t1,g1,t2,g2);sec.appendChild(box);c?c.replaceWith(sec):h.insertAdjacentElement("afterend",sec);renderCnpj();render();renderBar()}
function renderCnpj(){const h=document.getElementById("hc-cnpj");if(!h)return;if(h.textContent="",!modoEmpresa)return;const c=document.createElement("div");c.style.cssText="background:#fff;border:1px solid #cbe0d3;border-radius:12px;padding:16px;margin-bottom:20px;";const r=document.createElement("div");r.style.cssText="display:flex;gap:8px;";const i=document.createElement("input");i.className="hc-in";i.style.flex="1";i.placeholder="Digite o CNPJ da empresa (14 números)";empresa&&(i.value=empresa.cnpj);const b=document.createElement("button");b.className="hc-btn";b.style.width="auto";b.textContent="Consultar CNPJ";const n=document.createElement("div");n.style.cssText="margin-top:8px;font-weight:700;font-size:.9rem;";empresa&&(n.textContent="✓ "+empresa.razao+" | 📍 "+empresa.end);b.onclick=async()=>{const v=i.value.replace(/\D/g,"");if(14!==v.length)return void(n.textContent="Digite 14 números.");n.textContent="Consultando Receita Federal...";const d=await buscarCnpj(v);d&&d.razao?(empresa={cnpj:v,razao:d.razao,end:d.end},localStorage.setItem("herbo_empresa",JSON.stringify(empresa)),n.textContent="✓ "+d.razao+" | 📍 "+d.end):n.textContent="CNPJ não encontrado. Confira os números."};r.append(i,b);c.append(r,n);h.appendChild(c)}
function render(){const g1=document.getElementById("hc-g1"),g2=document.getElementById("hc-g2");if(!g1||!g2)return;g1.textContent="";g2.textContent="";ITENS.filter(i=>!busca||i.nome.toLowerCase().includes(busca)).forEach(i=>{const mk=()=>{const c=document.createElement("div");if(c.className="hc-card",i.shield){const s=document.createElement("span");s.style.cssText="position:absolute;top:10px;right:10px;background:#eef7f1;border:1px solid #cde3d5;border-radius:8px;padding:3px 6px;font-size:.82rem;";s.textContent="🛡️";c.appendChild(s)}c.appendChild(criarIcone(i.tipo));const r=document.createElement("div");r.style.cssText="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;font-weight:700;font-size:.86rem;gap:4px;";const m=document.createElement("span");m.style.color="#1ea861";m.textContent=i.nome;const t=document.createElement("span");t.textContent="⭐ 5";r.append(m,t);const b=document.createElement("button");return b.className="hc-btn",b.textContent="Ver valores",c.append(r,b),c.onclick=()=>abrirModal(i),c};i.top&&g1.appendChild(mk());g2.appendChild(mk())})}
function abrirModal(i){if(modoEmpresa&&!empresa)return void alert("Consulte o CNPJ da empresa antes.");const bg=document.createElement("div");bg.className="hc-bg";bg.onclick=e=>{e.target===bg&&bg.remove()};const md=document.createElement("div");md.className="hc-md";const h=document.createElement("h3");h.textContent=i.nome;md.appendChild(h);i.opcoes.forEach(o=>{const r=document.createElement("div");r.className="hc-op";const t=document.createElement("div");t.textContent=o.nome+" — "+brl(o.preco);t.style.fontWeight="700";const b=document.createElement("button");b.className="hc-btn";b.style.width="auto";b.textContent="+ Contratar";b.onclick=()=>{carrinho.push({nome:i.nome+" ("+o.nome+")",preco:Math.round(o.preco*REGIOES[regiao].fator)});localStorage.setItem("herbo_carrinho",JSON.stringify(carrinho));renderBar();bg.remove()};r.append(t,b);md.appendChild(r)});bg.appendChild(md);document.body.appendChild(bg)}
function renderBar(){let b=document.getElementById("hc-bar");if(b||(b=document.createElement("div"),b.id="hc-bar",b.className="hc-bar",document.body.appendChild(b)),0===carrinho.length)return void b.classList.remove("on");b.classList.add("on");b.textContent="";const t=carrinho.reduce((a,b)=>a+b.preco,0),w=document.createElement("div");w.style.cssText="max-width:1260px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;font-weight:800;";w.textContent="🛒 "+carrinho.length+" serviço(s) • Total: "+t.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});const n=document.createElement("button");n.className="hc-btn";n.style.width="auto";n.textContent="Pagar Agora e Agendar →";n.onclick=()=>alert("Vitrine pronta! Próximo passo: Login Google + Asaas + Agenda.");w.appendChild(n);b.appendChild(w)}
"loading"===document.readyState?document.addEventListener("DOMContentLoaded",iniciarLoja):iniciarLoja();
