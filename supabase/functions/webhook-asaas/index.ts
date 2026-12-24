import { createClient } from "npm:@supabase/supabase-js@2"

Deno.serve(async (req) => {
  try {
    const body = await req.json()
    const evento = body.event || ""
    const payment = body.payment || {}
    const pedidoId = payment.externalReference

    if (pedidoId && (evento === "PAYMENT_RECEIVED" || evento === "PAYMENT_CONFIRMED")) {
      const sbAdmin = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
      )

      // 1. Atualiza para PAGO e recupera o registro já com o ticket_numero gerado pelo trigger
      const { data: pedido } = await sbAdmin
        .from("pedidos")
        .update({ status_pagamento: "PAGO" })
        .eq("id", pedidoId)
        .select("*")
        .single()

      if (pedido) {
        // 2. Extrai o WhatsApp do cliente salvo no endereço/documento
        const rawTexto = `${pedido.cliente_endereco || ""} ${pedido.cliente_documento || ""}`
        const digits = rawTexto.replace(/\D/g, "")
        const matchCel = digits.match(/(\d{2}9\d{8})/)
        const telefone = matchCel ? "55" + matchCel[1] : ""

        const ticket = pedido.ticket_numero || ("TKT-" + String(pedido.id).replace(/-/g, "").slice(0, 6).toUpperCase())
        const comprovanteUrl = payment.transactionReceiptUrl || payment.invoiceUrl || "https://herbocleansp.com.br"
        const dataFmt = pedido.data_agendada ? String(pedido.data_agendada).split("-").reverse().join("/") : ""

        const msgWhats = [
          `✅ *Pagamento Confirmado — Herbo Clean!*`,
          ``,
          `Olá, *${pedido.cliente_nome}*! Seu agendamento está garantido.`,
          `🎫 *Ticket de Acompanhamento:* #${ticket}`,
          `📅 *Data e Horário:* ${dataFmt} às ${pedido.horario_agendado || ""}`,
          `📍 *Local:* ${(pedido.cliente_endereco || "").split("|")[0].trim()}`,
          `🧾 *Comprovante Asaas:* ${comprovanteUrl}`,
          ``,
          `Acompanhe o status em tempo real pelo site clicando em *Consultar Ticket* usando o código *#${ticket}*.`
        ].join("\n")

        // 3. Dispara automaticamente via API de WhatsApp (Evolution API / Z-API / Webhook n8n/Make) se configurada nos Secrets
        const waApiUrl = (Deno.env.get("WHATSAPP_API_URL") || "").trim()
        const waApiToken = (Deno.env.get("WHATSAPP_API_TOKEN") || "").trim()

        if (telefone && waApiUrl) {
          await fetch(waApiUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(waApiToken ? { "apikey": waApiToken, "Authorization": `Bearer ${waApiToken}` } : {})
            },
            body: JSON.stringify({
              number: telefone,
              phone: telefone,
              text: msgWhats,
              message: msgWhats,
              ticket: "#" + ticket,
              comprovante: comprovanteUrl
            })
          })
        }
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" }
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 400 })
  }
})