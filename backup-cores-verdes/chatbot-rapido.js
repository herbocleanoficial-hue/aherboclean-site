(function() {
  const WHATS_URL = ["https:/", "wa.me", "5511926126244?text=Ol%C3%A1%2C%20vim%20pelo%20site%20da%20Herbo%20Clean%20e%20gostaria%20de%20falar%20com%20um%20atendente."].join("/");

  const PERGUNTAS = [
    { q: "💰 Como vejo os valores?", a: "Para ver os valores exatos da sua região, clique em 'Entrar com Google' no topo e informe seu CEP (Pessoa Física) ou CNPJ (Empresas)." },
    { q: "⏱️ Quanto tempo leva para secar?", a: "A secagem completa leva de 4 a 8 horas após a higienização, dependendo da ventilação do ambiente e do tipo de tecido." },
    { q: "🛡️ Como funciona a impermeabilização?", a: "Aplicamos uma blindagem hidrorepelente que repele líquidos (água, vinho, café, sucos) sem alterar a cor ou o toque do estofado." },
    { q: "📅 Quais dias e horários vocês atendem?", a: "Atendemos de Segunda a Domingo, nos turnos Comercial (08h às 16h) e Noturno (18h30 e 20h30). Você escolhe o horário livre direto no carrinho!" },
    { q: "🏢 Vocês atendem empresas e emitem NF?", a: "Sim! Selecione a aba 'Empresas' no topo, informe o CNPJ para puxar o cadastro automaticamente e finalize o agendamento." },
    { q: "💳 Quais são as formas de pagamento?", a: "Aceitamos Pix, Cartão de Crédito e Boleto com pagamento seguro online antes da confirmação do horário." },
    { q: "👩‍💻 Falar com atendente", a: "Você pode falar diretamente com nossa equipe pelo WhatsApp +55 (11) 92612-6244 clicando no botão verde 'Falar com Atendente' logo abaixo!" }
  ];

  function responder(texto) {
    const t = (texto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (t.includes("atendente") || t.includes("humano") || t.includes("whatsapp") || t.includes("telefone") || t.includes("contato") || t.includes("falar")) return PERGUNTAS[6].a;
    if (t.includes("preco") || t.includes("valor") || t.includes("quanto custa") || t.includes("orcamento")) return PERGUNTAS[0].a;
    if (t.includes("secar") || t.includes("secagem") || t.includes("molhado") || t.includes("tempo")) return PERGUNTAS[1].a;
    if (t.includes("impermeab") || t.includes("liquido") || t.includes("mancha")) return PERGUNTAS[2].a;
    if (t.includes("horario") || t.includes("dia") || t.includes("domingo") || t.includes("sabado") || t.includes("noturno") || t.includes("agenda")) return PERGUNTAS[3].a;
    if (t.includes("empresa") || t.includes("cnpj") || t.includes("nota") || t.includes("comercial")) return PERGUNTAS[4].a;
    if (t.includes("pagar") || t.includes("pagamento") || t.includes("pix") || t.includes("cartao") || t.includes("boleto")) return PERGUNTAS[5].a;
    if (t.includes("ola") || t.includes("oi") || t.includes("bom dia") || t.includes("boa tarde") || t.includes("boa noite")) return "Olá! 👋 Sou o assistente rápido da Herbo Clean. Escolha uma dúvida abaixo ou clique em 'Falar com Atendente' (+55 11 92612-6244):";
    return "Para consultar valores e agendar, entre com sua conta Google no topo e informe seu CEP ou CNPJ. Se preferir atendimento humano, chame no WhatsApp +55 (11) 92612-6244!";
  }

  function iniciarBot() {
    const btn = document.createElement("button");
    btn.textContent = "💬 Dúvidas Rápidas";
    btn.style.cssText = "position:fixed;bottom:20px;right:20px;z-index:990;background:#147a43;color:#fff;border:none;border-radius:999px;padding:12px 18px;font-weight:700;font-size:.9rem;box-shadow:0 6px 20px rgba(20,122,67,.35);cursor:pointer;";

    const box = document.createElement("div");
    box.style.cssText = "position:fixed;bottom:76px;right:20px;width:340px;max-width:calc(100vw - 40px);background:#fff;border:1px solid #d5e5dc;border-radius:16px;box-shadow:0 12px 32px rgba(18,38,28,.18);z-index:991;display:none;flex-direction:column;overflow:hidden;font-family:system-ui,-apple-system,sans-serif;";

    const head = document.createElement("div");
    head.style.cssText = "background:#147a43;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:.95rem;";
    const hTitle = document.createElement("span");
    hTitle.textContent = "🌿 Atendimento Herbo Clean";
    const hClose = document.createElement("button");
    hClose.textContent = "✕";
    hClose.style.cssText = "background:none;border:none;color:#fff;font-size:1.1rem;cursor:pointer;";
    hClose.onclick = () => { box.style.display = "none"; };
    head.append(hTitle, hClose);

    const msgs = document.createElement("div");
    msgs.style.cssText = "padding:14px;height:230px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;background:#f8fcf9;font-size:.86rem;";

    function addMsg(txt, isUser) {
      const m = document.createElement("div");
      m.style.cssText = isUser
        ? "align-self:flex-end;background:#147a43;color:#fff;padding:9px 12px;border-radius:12px 12px 2px 12px;max-width:85%;line-height:1.35;"
        : "align-self:flex-start;background:#fff;color:#12261c;border:1px solid #dcebe2;padding:9px 12px;border-radius:12px 12px 12px 2px;max-width:88%;line-height:1.35;";
      m.textContent = txt;
      msgs.appendChild(m);
      msgs.scrollTop = msgs.scrollHeight;
    }

    addMsg("Olá! 👋 Como posso ajudar hoje? Clique em uma dúvida abaixo ou fale direto com nossa equipe:", false);

    const chips = document.createElement("div");
    chips.style.cssText = "padding:8px 12px;background:#fff;border-top:1px solid #eaf2ed;display:flex;gap:6px;overflow-x:auto;white-space:nowrap;";
    PERGUNTAS.forEach(p => {
      const c = document.createElement("button");
      c.textContent = p.q;
      c.style.cssText = "background:#eef7f1;color:#147a43;border:1px solid #cce3d5;border-radius:999px;padding:5px 10px;font-size:.76rem;font-weight:700;cursor:pointer;flex-shrink:0;";
      c.onclick = () => { addMsg(p.q, true); setTimeout(() => addMsg(p.a, false), 200); };
      chips.appendChild(c);
    });

    const waBar = document.createElement("div");
    waBar.style.cssText = "padding:8px 12px 0;background:#fff;";
    const waLink = document.createElement("a");
    waLink.href = WHATS_URL;
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.textContent = "📱 Falar com Atendente (+55 11 92612-6244)";
    waLink.style.cssText = "display:block;text-align:center;background:#25d366;color:#fff;text-decoration:none;padding:9px 12px;border-radius:9px;font-weight:700;font-size:.83rem;";
    waBar.appendChild(waLink);

    const form = document.createElement("form");
    form.style.cssText = "display:flex;padding:8px 12px 10px;background:#fff;gap:6px;";
    const inp = document.createElement("input");
    inp.placeholder = "Digite sua dúvida...";
    inp.style.cssText = "flex:1;border:1px solid #cde0d4;border-radius:8px;padding:8px 10px;font-size:.85rem;outline:none;";
    const send = document.createElement("button");
    send.type = "submit";
    send.textContent = "Enviar";
    send.style.cssText = "background:#147a43;color:#fff;border:none;border-radius:8px;padding:0 12px;font-weight:700;font-size:.83rem;cursor:pointer;";
    form.onsubmit = e => {
      e.preventDefault();
      const v = inp.value.trim();
      if (!v) return;
      addMsg(v, true);
      inp.value = "";
      setTimeout(() => addMsg(responder(v), false), 220);
    };
    form.append(inp, send);

    box.append(head, msgs, chips, waBar, form);
    btn.onclick = () => { box.style.display = box.style.display === "flex" ? "none" : "flex"; };
    document.body.append(btn, box);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarBot);
  else iniciarBot();
})();