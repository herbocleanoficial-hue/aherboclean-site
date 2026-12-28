const sb = window.supabase.createClient(window.HERBO_CFG.url, window.HERBO_CFG.key);
let listaPedidos = [], listaPerfis = [];
const brl = v => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

async function iniciar() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user || user.email.toLowerCase() !== window.HERBO_CFG.admin.toLowerCase()) {
    alert("Acesso restrito ao administrador.");
    location.href = "index.html";
    return;
  }
  document.getElementById("admin-email").textContent = user.email;
  await carregarTudo();
}

async function carregarTudo() {
  const [resPed, resUsr] = await Promise.all([
    sb.from("pedidos").select("*").order("data_agendada", { ascending: false }),
    sb.from("perfis").select("*")
  ]);
  listaPedidos = resPed.data || [];
  listaPerfis = resUsr.data || [];

  const totPago = listaPedidos.filter(p => p.status_pagamento === "PAGO" || p.status_pagamento === "CONFIRMED").reduce((a, b) => a + Number(b.valor_total || 0), 0);
  const totAgu = listaPedidos.filter(p => p.status_pagamento === "AGUARDANDO_ASAAS").reduce((a, b) => a + Number(b.valor_total || 0), 0);
  document.getElementById("kpi-pago").textContent = brl(totPago);
  document.getElementById("kpi-aguard").textContent = brl(totAgu);
  document.getElementById("kpi-ag").textContent = listaPedidos.length;
  document.getElementById("kpi-users").textContent = listaPerfis.length;

  renderPedidos();
  renderPerfis();
}

window.mudarAba = aba => {
  document.getElementById("t-ped").classList.toggle("active", aba === "ped");
  document.getElementById("t-usr").classList.toggle("active", aba === "usr");
  document.getElementById("box-ped").style.display = aba === "ped" ? "block" : "none";
  document.getElementById("box-usr").style.display = aba === "usr" ? "block" : "none";
};

window.renderPedidos = () => {
  const q = (document.getElementById("busca-ped").value || "").toLowerCase();
  const st = document.getElementById("filtro-st").value;
  const tb = document.getElementById("tb-ped");
  tb.textContent = "";

  listaPedidos.filter(p => {
    const okSt = st === "TODOS" || p.status_pagamento === st;
    return okSt && (!q || JSON.stringify(p).toLowerCase().includes(q));
  }).forEach(p => {
    const tr = document.createElement("tr");
    const cod = "#HC-" + String(p.id).replace(/-/g, "").slice(0, 6).toUpperCase() + (p.ticket_numero ? " • 🎫 #" + p.ticket_numero : "");
    const itens = Array.isArray(p.itens) ? p.itens.map(i => i.qtd + "x " + i.nome + (i.detalhe ? " (" + i.detalhe + ")" : "")).join(" | ") : "Serviço Herbo Clean";
    const telMatch = (p.cliente_endereco || p.cliente_documento || "").replace(/\D/g, "").match(/119\d{8}/);

    const td1 = document.createElement("td");
    td1.innerHTML = "<strong>" + cod + " • " + (p.cliente_nome || "Cliente") + "</strong><br><small style='color:#566a5f;'>" + (p.cliente_email || "") + "</small>";

    const td2 = document.createElement("td");
    td2.style.maxWidth = "260px";
    td2.textContent = itens;

    const td3 = document.createElement("td");
    td3.style.maxWidth = "260px";
    td3.innerHTML = "<small>" + (p.cliente_documento || "") + "</small><br>" + (p.cliente_endereco || "");

    const td4 = document.createElement("td");
    td4.innerHTML = "<strong>" + (p.data_agendada || "") + "</strong><br>" + (p.horario_agendado || "");

    const td5 = document.createElement("td");
    td5.innerHTML = "<strong>" + brl(p.valor_total) + "</strong>";

    const td6 = document.createElement("td");
    let bClass = "b-aguard";
    if (p.status_pagamento === "PAGO" || p.status_pagamento === "CONFIRMED") bClass = "b-pago";
    else if (p.status_pagamento === "AGENDADO_CRM") bClass = "b-crm";
    else if (p.status_pagamento === "CANCELADO") bClass = "b-canc";

    const badge = document.createElement("span");
    badge.className = "badge " + bClass;
    badge.textContent = p.status_pagamento;

    const sel = document.createElement("select");
    sel.style.cssText = "display:block;margin-top:6px;padding:4px 6px;font-size:.76rem;";
    [["", "Alterar status..."], ["PAGO", "✅ Marcar PAGO"], ["AGUARDANDO_ASAAS", "⏳ Aguardando"], ["AGENDADO_CRM", "📘 Agendado CRM"], ["CANCELADO", "❌ Cancelado"]].forEach(op => {
      const o = document.createElement("option"); o.value = op[0]; o.textContent = op[1]; sel.appendChild(o);
    });
    sel.onchange = async () => { if (sel.value) { await sb.from("pedidos").update({ status_pagamento: sel.value }).eq("id", p.id); await carregarTudo(); } };
    const selEtapa = document.createElement("select");
    selEtapa.style.cssText = "display:block;margin-top:6px;padding:4px 6px;font-size:.76rem;background:#f4faf6;";
    [
      ["CONFIRMADO", "Etapa: 1. Confirmado"],
      ["ESCALADO", "Etapa: 2. Equipe Escalada"],
      ["A_CAMINHO", "Etapa: 3. Técnico a Caminho"],
      ["CONCLUIDO", "Etapa: 4. Serviço Concluído"]
    ].forEach(op => {
      const o = document.createElement("option");
      o.value = op[0];
      o.textContent = op[1];
      if ((p.etapa_servico || "CONFIRMADO") === op[0]) o.selected = true;
      selEtapa.appendChild(o);
    });
    selEtapa.onchange = async () => {
      await sb.from("pedidos").update({ etapa_servico: selEtapa.value }).eq("id", p.id);
      await carregarTudo();
    };
    td6.append(badge, sel, selEtapa);

    const td7 = document.createElement("td");
    td7.style.cssText = "display:flex;flex-direction:column;gap:5px;";

    const bReag = document.createElement("button");
    bReag.className = "btn btn-b";
    bReag.textContent = "📅 Reagendar";
    bReag.onclick = async () => {
      const nd = prompt("Nova data (AAAA-MM-DD):", p.data_agendada || "");
      if (!nd) return;
      const nh = prompt("Novo horário (ex: 08:00, 10:00, 14:00, 18:30, 20:30):", p.horario_agendado || "");
      if (!nh) return;
      await sb.from("pedidos").update({ data_agendada: nd.trim(), horario_agendado: nh.trim() }).eq("id", p.id);
      await carregarTudo();
    };

    const bVal = document.createElement("button");
    bVal.className = "btn btn-b";
    bVal.textContent = "💲 Ajustar Valor";
    bVal.onclick = async () => {
      const nv = prompt("Novo valor total (ex: 249.90):", p.valor_total || 0);
      if (!nv || isNaN(Number(nv))) return;
      await sb.from("pedidos").update({ valor_total: Number(nv) }).eq("id", p.id);
      await carregarTudo();
    };

    td7.append(bReag, bVal);

    if (telMatch) {
      const aWa = document.createElement("a");
      aWa.className = "btn btn-w";
      aWa.target = "_blank";
      aWa.textContent = "💬 WhatsApp";
      const tktAtual = p.ticket_numero ? ("#" + p.ticket_numero) : cod;
      const dtFmtAdm = p.data_agendada ? p.data_agendada.split("-").reverse().join("/") : "";
      const msgTkt = (p.status_pagamento === "PAGO" || p.status_pagamento === "CONFIRMED")
        ? `✅ *Pagamento Confirmado — Herbo Clean!*\nOlá, *${p.cliente_nome}*!\n🎫 *Ticket:* ${tktAtual}\n📅 *Agendamento:* ${dtFmtAdm} às ${p.horario_agendado || ""}\nAcompanhe seu atendimento em https://herbocleansp.com.br clicando em *Consultar Ticket*.`
        : `Olá *${p.cliente_nome}*, aqui é da Herbo Clean sobre seu agendamento ${cod} (${dtFmtAdm} às ${p.horario_agendado || ""}).`;
      aWa.textContent = p.ticket_numero ? "🎫 Enviar Ticket (Whats)" : "💬 WhatsApp";
      aWa.href = ["https:/", "wa.me", "55" + telMatch[0] + "?text=" + encodeURIComponent(msgTkt)].join("/");
      td7.appendChild(aWa);
    }

    const bDel = document.createElement("button");
    bDel.className = "btn btn-r";
    bDel.textContent = "🗑️ Excluir";
    bDel.onclick = async () => {
      if (confirm("Deseja realmente excluir o pedido " + cod + "?")) {
        await sb.from("pedidos").delete().eq("id", p.id);
        await carregarTudo();
      }
    };
    td7.appendChild(bDel);

    tr.append(td1, td2, td3, td4, td5, td6, td7);
    tb.appendChild(tr);
  });
};

window.renderPerfis = () => {
  const q = (document.getElementById("busca-usr").value || "").toLowerCase();
  const tb = document.getElementById("tb-usr");
  tb.textContent = "";
  listaPerfis.filter(u => !q || JSON.stringify(u).toLowerCase().includes(q)).forEach(u => {
    const tr = document.createElement("tr");
    const ativo = u.ativo !== false;

    const td1 = document.createElement("td"); td1.innerHTML = "<strong>" + (u.nome || "Sem nome") + "</strong>";
    const td2 = document.createElement("td"); td2.textContent = u.email || "";

    const td3 = document.createElement("td");
    const selT = document.createElement("select");
    ["Pessoa Física", "Empresas"].forEach(tp => {
      const o = document.createElement("option"); o.value = tp; o.textContent = tp;
      if ((u.tipo_conta || "Pessoa Física") === tp) o.selected = true;
      selT.appendChild(o);
    });
    selT.onchange = async () => { await sb.from("perfis").update({ tipo_conta: selT.value }).eq("id", u.id); await carregarTudo(); };
    td3.appendChild(selT);

    const td4 = document.createElement("td");
    td4.innerHTML = (u.cnpj ? "CNPJ: " + u.cnpj + "<br>" : "") + (u.endereco || "—");

    const td5 = document.createElement("td");
    td5.innerHTML = "<span class='badge " + (ativo ? "b-pago" : "b-canc") + "'>" + (ativo ? "ATIVO" : "BLOQUEADO") + "</span>";

    const td6 = document.createElement("td");
    td6.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;";
    const bEnd = document.createElement("button"); bEnd.className = "btn btn-b"; bEnd.textContent = "✏️ Endereço";
    bEnd.onclick = async () => {
      const ne = prompt("Novo endereço:", u.endereco || "");
      if (ne !== null) { await sb.from("perfis").update({ endereco: ne }).eq("id", u.id); await carregarTudo(); }
    };
    const bBlk = document.createElement("button"); bBlk.className = "btn " + (ativo ? "btn-r" : "btn-g"); bBlk.textContent = ativo ? "Bloquear" : "Ativar";
    bBlk.onclick = async () => { await sb.from("perfis").update({ ativo: !ativo }).eq("id", u.id); await carregarTudo(); };
    td6.append(bEnd, bBlk);

    tr.append(td1, td2, td3, td4, td5, td6);
    tb.appendChild(tr);
  });
};

iniciar();