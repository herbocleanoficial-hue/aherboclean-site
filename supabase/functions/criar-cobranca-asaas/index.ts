const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })

  try {
    const { pedido_id, nome, email, valor, cpfCnpj } = await req.json()
    const apiKey = (Deno.env.get("ASAAS_API_KEY") || "").trim()
    const baseUrl = apiKey.includes("hmlg")
      ? ["https:/", "https://asaas.com", "api", "v3"].join("/")
      : ["https:/", "https://asaas.com", "v3"].join("/")

    const docLimpo = (cpfCnpj || "").replace(/\D/g, "")

    // 1. Busca cliente no Asaas por e-mail
    const buscaRes = await fetch(`${baseUrl}/customers?email=${encodeURIComponent(email)}`, {
      headers: { "access_token": apiKey }
    })
    const buscaData = await buscaRes.json()
    let customerId = buscaData.data?.[0]?.id

    if (!customerId) {
      const payloadCliente: Record<string, string> = { name: nome, email: email }
      if (docLimpo.length === 11 || docLimpo.length === 14) payloadCliente.cpfCnpj = docLimpo
      const novoCliente = await fetch(`${baseUrl}/customers`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "access_token": apiKey },
        body: JSON.stringify(payloadCliente)
      })
      const clienteData = await novoCliente.json()
      if (!clienteData.id) {
        throw new Error(clienteData.errors?.[0]?.description || "Erro ao cadastrar cliente no Asaas")
      }
      customerId = clienteData.id
    } else if (docLimpo.length === 11 || docLimpo.length === 14) {
      await fetch(`${baseUrl}/customers/${customerId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "access_token": apiKey },
        body: JSON.stringify({ cpfCnpj: docLimpo })
      })
    }

    // 2. Cria a cobrança no Asaas (Pix, Cartão de Crédito ou Boleto)
    const vencimento = new Date(Date.now() + 86400000).toISOString().split("T")[0]
    const cobRes = await fetch(`${baseUrl}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "access_token": apiKey },
      body: JSON.stringify({
        customer: customerId,
        billingType: "UNDEFINED",
        value: Number(valor),
        dueDate: vencimento,
        description: `Serviço Herbo Clean - Pedido #HC-${String(pedido_id).slice(0,6).toUpperCase()}`,
        externalReference: String(pedido_id)
      })
    })
    const cobData = await cobRes.json()

    if (!cobData.invoiceUrl) {
      throw new Error(cobData.errors?.[0]?.description || "Erro ao gerar fatura no Asaas")
    }

    return new Response(JSON.stringify({ invoiceUrl: cobData.invoiceUrl, id: cobData.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    })
  }
})