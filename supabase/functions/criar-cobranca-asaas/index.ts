const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" }

async function asaasFetch(url: string, apiKey: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", "User-Agent": "HerboCleanSite/1.0", "access_token": apiKey, ...(init?.headers || {}) }
  })
  const raw = await res.text()
  if (!raw) throw new Error(`Asaas retornou vazio (HTTP ${res.status}).`)
  try { return JSON.parse(raw) } catch { throw new Error(`Erro HTTP ${res.status}: ${raw.slice(0, 120)}`) }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })
  try {
    const { pedido_id, nome, email, valor, cpfCnpj, recorrencia, billingType, creditCard, creditCardHolderInfo, installmentCount } = await req.json()
    let apiKey = (Deno.env.get("ASAAS_API_KEY") || "").trim().replace(/^["']|["']$/g, "")
    if (!apiKey) throw new Error("ASAAS_API_KEY vazia no Supabase.")
    if (!apiKey.startsWith("$")) apiKey = "$" + apiKey

    const isSandbox = apiKey.includes("_hmlg_") || apiKey.includes("sandbox")
    const host = isSandbox ? ("api-sandbox." + "asaas.com") : ("api." + "asaas.com")
    const baseUrl = "https://" + host + "/v3"
    const docLimpo = (cpfCnpj || "").replace(/\D/g, "")

    const buscaData = await asaasFetch(`${baseUrl}/customers?email=${encodeURIComponent(email)}`, apiKey)
    let customerId = buscaData.data?.[0]?.id

    if (!customerId) {
      const payload: Record<string, string> = { name: nome || "Cliente Herbo Clean", email: email }
      if (docLimpo.length === 11 || docLimpo.length === 14) payload.cpfCnpj = docLimpo
      const cli = await asaasFetch(`${baseUrl}/customers`, apiKey, { method: "POST", body: JSON.stringify(payload) })
      if (!cli.id) throw new Error(cli.errors?.[0]?.description || "Erro ao criar cliente no Asaas")
      customerId = cli.id
    } else if (docLimpo.length === 11 || docLimpo.length === 14) {
      await asaasFetch(`${baseUrl}/customers/${customerId}`, apiKey, { method: "POST", body: JSON.stringify({ cpfCnpj: docLimpo }) })
    }

    const venc = new Date(Date.now() + 86400000).toISOString().split("T")[0]
    const tagPlano = recorrencia && recorrencia !== "Única vez" ? ` • Plano ${recorrencia}` : ""
    const tipo = billingType || "UNDEFINED"

    const paymentBody: Record<string, unknown> = {
      customer: customerId,
      billingType: tipo,
      value: Number(valor),
      dueDate: venc,
      description: `Herbo Clean #HC-${String(pedido_id).slice(0,6).toUpperCase()}${tagPlano}`,
      externalReference: String(pedido_id)
    }

    if (tipo === "CREDIT_CARD" && creditCard) {
      const parcelas = Math.max(1, Math.min(12, Number(installmentCount) || 1))
      if (parcelas > 1) {
        paymentBody.installmentCount = parcelas
        paymentBody.totalValue = Number(valor)
      }
      paymentBody.creditCard = creditCard
      paymentBody.creditCardHolderInfo = creditCardHolderInfo
    }

    const cob = await asaasFetch(`${baseUrl}/payments`, apiKey, {
      method: "POST",
      body: JSON.stringify(paymentBody)
    })

    if (cob.errors) throw new Error(cob.errors[0]?.description || "Pagamento recusado pelo Asaas")
    if (!cob.id) throw new Error("Erro ao processar cobrança no Asaas")

    let pixData = null
    if (tipo === "PIX") {
      pixData = await asaasFetch(`${baseUrl}/payments/${cob.id}/pixQrCode`, apiKey)
    }

    return new Response(JSON.stringify({ id: cob.id, status: cob.status, invoiceUrl: cob.invoiceUrl, pix: pixData }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } })
  }
})
