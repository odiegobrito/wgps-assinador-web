const statusDiv = document.getElementById("status");
const downloadBtn = document.getElementById("downloadBtn");
const fileName = document.getElementById("fileName");

const contractName = localStorage.getItem("contractName") || "Contrato.pdf";
fileName.textContent = contractName;

init();

function init() {
  const fileUrl = localStorage.getItem("signedPdf");

  if (!fileUrl || typeof fileUrl !== "string") {
    showError("Nenhum PDF assinado encontrado.");
    return;
  }

  if (!fileUrl.includes("data:application/pdf")) {
    showError("Arquivo inválido ou corrompido.");
    return;
  }

  enableDownload(fileUrl);
}

function enableDownload(base64) {
  try {
    const blob = base64ToBlob(base64);
    const url = URL.createObjectURL(blob);

    statusDiv.innerHTML = `
      <p class="text-green-400">✅ PDF pronto para download</p>
    `;

    downloadBtn.href = url;
    downloadBtn.download = contractName;

    downloadBtn.classList.remove("opacity-50", "pointer-events-none");

  } catch (err) {
    console.error(err);
    showError("Erro ao processar o arquivo.");
  }
}

function base64ToBlob(base64) {
  const parts = base64.split(",");

  if (parts.length !== 2) {
    throw new Error("Base64 inválido");
  }

  const byteCharacters = atob(parts[1]);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  return new Blob([new Uint8Array(byteNumbers)], {
    type: "application/pdf"
  });
}

function showError(message) {
  statusDiv.innerHTML = `
    <p class="text-red-400">⚠️ ${message}</p>
  `;

  downloadBtn.classList.add("opacity-50", "pointer-events-none");
}

function goHome() {
  localStorage.removeItem("signedPdf");
  localStorage.removeItem("contractName");

  window.location.href = "/";
}