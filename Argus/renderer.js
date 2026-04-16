async function gerar() {
  console.log("Gerando PDF e CSV...");
  const dados = {
    cliente: document.getElementById("cliente").value.toUpperCase(),
    data: document.getElementById("data").value,
    orcamento: document.getElementById("orcamento").value,
    excludentes: document.getElementById("excludentes").value,
    valor: document.getElementById("valor").value,
    pagamento: document.getElementById("pagamento").value,
    prazo: document.getElementById("prazo").value,
    obs: document.getElementById("obs").value,
  };
  function formatarDataBR(dataISO) {
    if (!dataISO) return "";
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}/${mes}/${ano}`;
  }
  if (dados.data) {
    const [ano, mes, dia] = dados.data.split("-");
    dados.data = `${dia}/${mes}/${ano}`;
  }
  // Formata valor para moeda BR
  if (dados.valor) {
    // Remove tudo que não seja número
    const numero = Number(dados.valor.replace(/\D/g, ""));
    // Divide por 10 e formata
    dados.valor = (numero).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
    await window.api.gerarPDF(dados);

    await window.api.salvarCSV(
      `${dados.cliente};${dados.data};${dados.orcamento};${dados.excludentes};RS: ${dados.valor};${dados.pagamento};${dados.prazo};${dados.obs}`,
    );

    alert("PDF e CSV gerados com sucesso!");
  }
}

function novoOrcamento() {
  document.getElementById("cliente").value = "";
  document.getElementById("data").value = "";
  document.getElementById("orcamento").value = "";
  document.getElementById("excludentes").value = "";
  document.getElementById("valor").value = "";
  document.getElementById("pagamento").value = "";
  document.getElementById("prazo").value = "";
  document.getElementById("obs").value = "";
}

