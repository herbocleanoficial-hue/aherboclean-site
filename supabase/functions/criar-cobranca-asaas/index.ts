const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" }
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })
  try {
    const { pedido_id, nome, email, valor, cpfCnpj } = await req.json()
    const apiKey = (Deno.env.get("ASAAS_API_KEY") || "").trim()
    const sub = apiKey.includes("hmlg") ? "api-sandbox" : "api"
    const baseUrl = ["https:/", sub + ".asaas.com", "v3"].join("/")
    const docLimpo = (cpfCnpj || "").replace(/\D/g, "")

    const buscaRes = await fetch(`${baseUrl}/customers?email=${encodeURIComponent(email)}`, { headers: { "access_token": apiKey } })
    const buscaData = await buscaRes.json()
    let customerId = buscaData.data?.[0]?.id

    if (!customerId) {
      const payload: Record<string, string> = { name: nome || "Cliente Herbo Clean", email: email }
      if (docLimpo.length === 11 || docLimpo.length === 14) payload.cpfCnpj = docLimpo
      const novo = await fetch(`${baseUrl}/customers`, { method: "POST", headers: { "Content-Type": "application/json", "access_token": apiKey }, body: JSON.stringify(payload) })
      const cli = await novo.json()
      if (!cli.id) throw new Error(cli.errors?.[0]?.description || "Erro ao cadastrar cliente no Asaas")
      customerId = cli.id
    } else if (docLimpo.length === 11 || docLimpo.length === 14) {
      await fetch(`${baseUrl}/customers/${customerId}`, { method: "POST", headers: { "Content-Type": "application/json", "access_token": apiKey }, body: JSON.stringify({ cpfCnpj: docLimpo }) })
    }

    const venc = new Date(Date.now() + 86400000).toISOString().split("T")[0]
    const cobRes = await fetch(`${baseUrl}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "access_token": apiKey },
      body: JSON.stringify({ customer: customerId, billingType: "UNDEFINED", value: Number(valor), dueDate: venc, description: `Herbo Clean #HC-${String(pedido_id).slice(0,6).toUpperCase()}`, externalReference: String(pedido_id) })
    })
    const cob = await cobRes.json()
    if (!cob.invoiceUrl) throw new Error(cob.errors?.[0]?.description || "Erro ao gerar fatura no Asaas")

    return new Response(JSON.stringify({ invoiceUrl: cob.invoiceUrl, id: cob.id }), { headers: { ...corsHeaders, "Content-Type": "application/json" } })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } })
  }
})