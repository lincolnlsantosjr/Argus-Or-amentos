const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
gerarPDF: (dados) => ipcRenderer.invoke("gerar-pdf", dados),
  salvarCSV: (linha) => ipcRenderer.invoke("salvar-csv", linha)
});
