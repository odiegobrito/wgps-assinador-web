async function addSignatureToPdf(
  pdfUrl,
  signatureBase64,
  options = {}
) {
  const { PDFDocument } = PDFLib;

  try {
    const {
      pageIndex = 0,
      x = null,
      y = 100,
      scale = 0.25
    } = options;

    const existingPdfBytes = await fetch(pdfUrl).then(res => {
      if (!res.ok) throw new Error("Erro ao carregar PDF");
      return res.arrayBuffer();
    });

    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const pages = pdfDoc.getPages();

    if (!pages.length) {
      throw new Error("PDF sem páginas");
    }

    const page = pages[pageIndex] || pages[0];

    const signatureImage = await pdfDoc.embedPng(signatureBase64);

    const sigWidth = signatureImage.width * scale;
    const sigHeight = signatureImage.height * scale;

    const { width, height } = page.getSize();

    const finalX = x !== null ? x : (width - sigWidth) / 2;
    const finalY = y;

    // 🖊️ Desenha assinatura
    page.drawImage(signatureImage, {
      x: finalX,
      y: finalY,
      width: sigWidth,
      height: sigHeight
    });

    const pdfBytes = await pdfDoc.save();

    const blob = new Blob([pdfBytes], {
      type: "application/pdf"
    });

    const url = URL.createObjectURL(blob);

    console.log("✅ PDF gerado com sucesso");

    return url;

  } catch (error) {
    console.error("❌ Erro no PDF:", error);
    throw error;
  }
}

function loadPdfPreview() {
  const container = document.getElementById("pdfPreview");
  const pdfData = localStorage.getItem("contractFile");

  if (!pdfData) {
    container.innerHTML = "<p class='text-red-500'>PDF não encontrado</p>";
    return;
  }

  container.innerHTML = `
    <iframe 
      src="${pdfData}" 
      class="w-full h-full rounded-xl"
    ></iframe>
  `;
}

// chama ao carregar
loadPdfPreview();

