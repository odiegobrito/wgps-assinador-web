const state = {
  contractFile: null
};

const elements = {
  nome: document.getElementById("nome"),
  fileInput: document.getElementById("fileInput"),
  uploadArea: document.getElementById("uploadArea"),
  nextBtn: document.getElementById("nextBtn"),
  placeholder: document.getElementById("placeholder"),
  fileInfo: document.getElementById("fileInfo"),
  fileName: document.getElementById("fileName"),
  fileSize: document.getElementById("fileSize"),
  changeFile: document.getElementById("changeFile")
};

init();

function init() {
  setUserName();
  bindEvents();
}

function bindEvents() {
  elements.fileInput.addEventListener("change", onFileChange);
  elements.changeFile.addEventListener("click", openFilePicker);
  elements.nextBtn.addEventListener("click", handleNext);
}

function openFilePicker() {
  elements.fileInput.click();
}

function onFileChange(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (!isValidFile(file)) {
    showError("Formato inválido. Use PDF, DOC ou DOCX.");
    resetInput();
    return;
  }

  state.contractFile = file;

  updateUI(file);
  enableNextButton();
  persistFile(file);
}

function isValidFile(file) {
  const allowedTypes = new Set([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ]);

  return allowedTypes.has(file.type);
}

function updateUI(file) {
  elements.placeholder.classList.add("hidden");
  elements.fileInfo.classList.remove("hidden");
  elements.fileInfo.classList.add("flex");
  elements.changeFile.classList.remove("hidden");

  elements.fileName.textContent = file.name;
  elements.fileSize.textContent = formatFileSize(file.size);
}

function enableNextButton() {
  elements.nextBtn.disabled = false;
}

function resetInput() {
  elements.fileInput.value = "";
  state.contractFile = null;
}

function persistFile(file) {

  const reader = new FileReader();

  reader.onload = () => {
    try {
      localStorage.setItem("contractFile", reader.result);
      localStorage.setItem("contractName", file.name);
    } catch (error) {
      console.error("Erro ao salvar arquivo:", error);
      showError("Arquivo muito grande para armazenamento local.");
    }
  };

  reader.onerror = () => {
    showError("Erro ao processar o arquivo.");
  };

  reader.readAsDataURL(file);
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function setUserName() {
  const params = new URLSearchParams(window.location.search);
  const nome = params.get("nome") || "Usuário";
  elements.nome.textContent = nome;
}

function showError(message) {
  alert(message);   
}

function handleNext() {
  if (!state.contractFile) {
    showError("Faça upload do contrato primeiro.");
    return;
  }

  window.location.href = "/signature.html";
}