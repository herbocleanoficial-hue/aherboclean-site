import { createClient } from "npm:@supabase/supabase-js@2"

Deno.serve(async (req) => {
  try {
    const body = await req.json()
    const evento = body.event || ""
    const pedidoId = body.payment?.externalReference

    if (pedidoId && (evento === "PAYMENT_RECEIVED" || evento === "PAYMENT_CONFIRMED")) {
      const sbAdmin = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
      )
      await sbAdmin
        .from("pedidos")
        .update({ status_pagamento: "PAGO" })
        .eq("id", pedidoId)
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" }
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 400 })
  }
})