const sb = supabase.createClient(window.HERBO_CFG.url, window.HERBO_CFG.key);
const ADMIN_EMAIL = window.HERBO_CFG.admin.toLowerCase();

async function iniciarAdmin() {
  const { data: { user } } = await sb.auth.getUser();
  const headerUser = document.getElementById("admin-user");
  const body = document.getElementById("admin-body");

  if (!user) {
    headerUser.innerHTML = '<button class="btn" onclick="entrarGoogle()">Entrar com Google</button>';
    body.innerHTML = '<div class="card" style="text-align:center;padding:40px;"><h2>Painel Administrativo • HERBO CLEAN</h2><p>Entre com a conta Google autorizada (' + ADMIN_EMAIL + ') para administrar as contas.</p><button class="btn" onclick="entrarGoogle()">Entrar com Google</button></div>';
    return;
  }

  if (user.email.toLowerCase() !== ADMIN_EMAIL) {
    headerUser.innerHTML = '<span>' + user.email + '</span> <button class="btn" style="background:#c0392b" onclick="sair()">Sair</button>';
    body.innerHTML = '<div class="card" style="text-align:center;padding:40px;color:#c0392b;"><h2>Acesso Negado</h2><p>A conta <b>' + user.email + '</b> não tem permissão administrativa.</p></div>';
    return;
  }

  headerUser.innerHTML = '<span>👑 ' + user.email + '</span> <a href="index.html" class="btn" style="background:#147a43;text-decoration:none;margin-left:8px;">Ver Loja</a> <button class="btn" style="background:#566a5f;margin-left:6px;" onclick="sair()">Sair</button>';
  carregarContas();
}

window.entrarGoogle = () => sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href } });
window.sair = async () => { await sb.auth.signOut(); location.reload(); };

window.mostrarAba = (aba, btn) => {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  btn.classList.add("active");
  if (aba === "contas") carregarContas();
  else carregarPedidos();
};

async function carregarContas() {
  const box = document.getElementById("painel-conteudo");
  box.textContent = "Carregando contas...";
  const { data, error } = await sb.from("perfis").select("*").order("criado_em", { ascending: false });
  if (error || !data || data.length === 0) { box.innerHTML = "<p>Nenhuma conta cadastrada ainda.</p>"; return; }

  let html = '<h3>Contas Cadastradas (' + data.length + ')</h3><table><thead><tr><th>Cliente / Empresa</th><th>E-mail</th><th>Tipo</th><th>CNPJ / Endereço</th><th>Status</th><th>Ação</th></tr></thead><tbody>';
  data.forEach(u => {
    const isAtivo = u.status !== "BLOQUEADO";
    html += '<tr><td><b>' + (u.razao_social || u.nome || "Cliente") + '</b></td><td>' + (u.email || "") + '</td><td>' + (u.tipo_conta || "Pessoa Física") + '</td><td>' + (u.cnpj ? "CNPJ: " + u.cnpj + "<br><small>" + (u.endereco || "") + "</small>" : (u.endereco || "Residencial")) + '</td><td><span class="badge ' + (isAtivo ? "ativo" : "bloq") + '">' + (u.status || "ATIVO") + '</span></td><td><button class="btn" style="background:' + (isAtivo ? "#c0392b" : "#147a43") + '" onclick="alternarStatus(\'' + u.id + '\', \'' + (isAtivo ? "BLOQUEADO" : "ATIVO") + '\')">' + (isAtivo ? "Bloquear" : "Liberar") + '</button></td></tr>';
  });
  html += '</tbody></table>';
  box.innerHTML = html;
}

window.alternarStatus = async (id, novoStatus) => {
  await sb.from("perfis").update({ status: novoStatus }).eq("id", id);
  carregarContas();
};

async function carregarPedidos() {
  const box = document.getElementById("painel-conteudo");
  box.textContent = "Carregando pedidos...";
  const { data } = await sb.from("pedidos").select("*").order("criado_em", { ascending: false });
  if (!data || data.length === 0) { box.innerHTML = "<p>Nenhum pedido registrado ainda.</p>"; return; }

  let html = '<h3>Pedidos e Agendamentos (' + data.length + ')</h3><table><thead><tr><th>Cliente</th><th>Documento / Endereço</th><th>Data / Horário</th><th>Total</th><th>Pagamento</th></tr></thead><tbody>';
  data.forEach(p => {
    html += '<tr><td><b>' + p.cliente_nome + '</b><br><small>' + p.cliente_email + '</small></td><td>' + (p.cliente_documento || "") + '<br><small>' + (p.cliente_endereco || "") + '</small></td><td>' + (p.data_agendada || "A definir") + ' • ' + (p.horario_agendado || "") + '</td><td><b>R$ ' + Number(p.valor_total || 0).toFixed(2) + '</b></td><td><span class="badge ativo">' + p.status_pagamento + '</span></td></tr>';
  });
  html += '</tbody></table>';
  box.innerHTML = html;
}

iniciarAdmin();
