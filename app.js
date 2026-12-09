const b="https://herboclean.com.br/herboclean/servicos/";
const d=[
  ["O estofado da sala é a peça que mais recebe uso diário.",[["sofas.jpg","Higienização profunda","Injeção e extração retiram a sujeira impregnada na fibra."],["sofas.jpg","Manchas e odores","Pré-tratamento localizado antes da extração geral."],["fator-tecido.jpg","Tecidos delicados","Linho, veludo, chenille e suede com produto específico."],["sofas.jpg","Couro","Limpeza suave seguida de hidratação."]]],
  ["É a peça com que mais tempo se passa em contato.",[["colchoes.jpg","Duas faces","Tratamento completo do colchão, laterais e base box."],["../real/antes-depois-colchao-depois.jpg","Secagem controlada","Baixa umidade residual para voltar ao uso rápido."],["../acervo/passo/01-peca-do-cliente.jpg","Manchas e líquidos","Tratamento específico para derramamentos."]]],
  ["Cada fibra reage de um jeito à água e ao produto.",[["tapetes.jpg","Por tipo de fibra","Sisal, lã, algodão e sintéticos."],["../acervo/galeria/tapetes-e-carpetes-01-depois.jpg","Franjas e bordas","Tratamento delicado à parte."],["impermeabilizacao.jpg","Impermeabilização","Barreira que retarda absorção de líquidos."]]],
  ["Metragem grande e circulação constante pedem outro método.",[["carpete.jpg","Corporativo","Foco em corredores e recepções fora do expediente."],["../acervo/galeria/tapetes-e-carpetes-05-depois.jpg","Rotativa e extração","Escovação mecânica seguida de extração."],["../acervo/galeria/tapetes-e-carpetes-15-depois.jpg","Manutenção","Atendimento periódico programado."]]],
  ["Higienização em lote com horário combinado.",[["escritorio.jpg","Cadeiras","Assento, encosto e apoios em lote."],["../real/equipe-corporativo.jpg","Divisórias","Superfícies têxteis de baias."],["../acervo/galeria/cadeiras-e-poltronas-11-depois.jpg","Recepção","Poltronas, sofás e tapetes de entrada."]]],
  ["Trabalho feito com a cortina no próprio trilho.",[["cortinas.jpg","Sem retirar","Evita encolhimento e desmontagem."],["../acervo/passo/03-ambiente-entregue.jpg","Persianas e rolôs","Limpeza lâmina a lâmina."],["fator-ambiente.jpg","Blackout","Produtos compatíveis com laminados."]]],
  ["Ambiente fechado onde poeira e cheiro se concentram.",[["automotivo.jpg","Bancos e forração","Extração profunda em tecido e couro."],["../acervo/galeria/interiores-de-carro-01-depois.jpg","Carpete e assoalho","Remoção de poeira e areia."],["../acervo/galeria/interiores-de-carro-01-antes.jpg","Couro automotivo","Limpeza e hidratação contra ressecamento."]]],
  ["Limpeza técnica que preserva o acabamento.",[["pisos.jpg","Piso vinílico","Produto neutro sem abrasivos."],["../acervo/galeria/tapetes-e-carpetes-09-depois.jpg","Halls e corredores","Atendimento em condomínios e escritórios."]]]
];
document.querySelectorAll(".tabs span").forEach((s,i)=>{
  s.style.cursor="pointer";
  s.onclick=()=>{
    document.querySelectorAll(".tabs span").forEach(x=>x.classList.remove("active"));
    s.classList.add("active");
    const sec=s.closest("section");
    if(d[i]&&sec){
      sec.querySelector(".lead").textContent=d[i][0];
      sec.querySelector(".grid").innerHTML=d[i][1].map((c,k)=>`<div class="card"><img src="${b+c[0]}" style="width:100%;height:180px;object-fit:cover;border-radius:12px;margin-bottom:12px"><span class="n">0${k+1}</span><h3>${c[1]}</h3><p>${c[2]}</p></div>`).join("");
    }
  };
});
