const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })

  try {
    const { pedido_id, nome, email, valor } = await req.json()
    const apiKey = (Deno.env.get("ASAAS_API_KEY") || "").trim()
    const baseUrl = apiKey.includes("hmlg")
      ? ["https:/", "https://asaas.com", "api", "v3"].join("/")
      : ["https:/", "https://asaas.com", "v3"].join("/")

    // 1. Busca ou cria o cliente no Asaas
    const buscaRes = await fetch(`${baseUrl}/customers?email=${encodeURIComponent(email)}`, {
      headers: { "access_token": apiKey }
    })
    const buscaData = await buscaRes.json()
    let customerId = buscaData.data?.[0]?.id

    if (!customerId) {
      const novoCliente = await fetch(`${baseUrl}/customers`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "access_token": apiKey },
        body: JSON.stringify({ name: nome, email: email })
      })
      const clienteData = await novoCliente.json()
      customerId = clienteData.id
    }

    // 2. Cria a fatura com opção de Pix, Cartão de Crédito e Boleto
    const vencimento = new Date(Date.now() + 86400000).toISOString().split("T")[0]
    const cobRes = await fetch(`${baseUrl}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "access_token": apiKey },
      body: JSON.stringify({
        customer: customerId,
        billingType: "UNDEFINED",
        value: Number(valor),
        dueDate: vencimento,
        description: `Serviço Herbo Clean - Pedido #${pedido_id}`,
        externalReference: String(pedido_id)
      })
    })
    const cobData = await cobRes.json()

    if (!cobData.invoiceUrl) {
      throw new Error(cobData.errors?.[0]?.description || JSON.stringify(cobData))
    }

    return new Response(JSON.stringify({ invoiceUrl: cobData.invoiceUrl, id: cobData.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    })
  }
})