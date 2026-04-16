const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  win.loadFile("index.html");
}

app.whenReady().then(() => {
  ipcMain.handle("gerar-pdf", async (_, dados) => {
    let html = fs.readFileSync(
      path.join(__dirname, "templates/orcamento.html"),
      "utf-8",
    );

    html = html
      .replace(
        /\/templates\/img/g,
        `file://${path.join(__dirname, "templates/img")}`,
      )
      .replace(/{{cliente}}/g, dados.cliente)
      .replace(/{{data}}/g, dados.data)
      .replace(/{{orcamento}}/g, dados.orcamento)
      .replace(/{{excludentes}}/g, dados.excludentes)
      .replace(/{{valor}}/g, dados.valor)
      .replace(/{{pagamento}}/g, dados.pagamento)
      .replace(/{{prazo}}/g, dados.prazo)
      .replace(/{{obs}}/g, dados.obs);

    const tempPath = path.join(app.getPath("temp"), "orcamento_temp.html");
    fs.writeFileSync(tempPath, html, "utf-8");

    const pdfWin = new BrowserWindow({ show: false });
    await pdfWin.loadFile(tempPath);

    await new Promise((r) => setTimeout(r, 500)); //garante render

    const pdf = await pdfWin.webContents.printToPDF({
      pageSize: "A4",
      printBackground: true,
      margins: {
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
      },
      scaleFactor: 100,
    });

    const destino = path.join(
      app.getPath("desktop"),
      `Orçamento_${dados.cliente}.pdf`,
    );

    fs.writeFileSync(destino, pdf);
    pdfWin.close();

    console.log("PDF salvo em:", destino);
    return destino;
  });

  ipcMain.handle("salvar-csv", (_, linha) => {
    const caminho = path.join(app.getPath("desktop"), "orcamento.csv");

    if (!fs.existsSync(caminho)) {
      fs.writeFileSync(
        caminho,
        "cliente;data;orcamento;excludentes;valor;pagamento;prazo;obs\n",
      );
    }

    fs.appendFileSync(caminho, linha + "\n");
    return caminho;
  });

  createWindow();
});



app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
