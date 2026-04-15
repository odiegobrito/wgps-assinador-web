const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const confirmBtn = document.getElementById("confirmBtn");
const contractNameEl = document.getElementById("contractName");
const signatureImg = document.getElementById("signatureDrag");

const state = {
  isDrawing: false,
  hasDrawn: false,
  isDraggingEnabled: false,
  contractName: localStorage.getItem("contractName") || "Contrato.pdf",
  contractFile: localStorage.getItem("contractFile"),
};

if (!state.contractFile || !state.contractFile.startsWith("data:application/pdf")) {
  alert("Contrato inválido ou corrompido.");
  window.location.href = "/";
}

contractNameEl.innerText = state.contractName;
setupCanvas();
setupEvents();
updateStatus();

function setupCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.offsetWidth;
  const height = 200;

  canvas.width = width * ratio;
  canvas.height = height * ratio;

  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(ratio, ratio);

  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#000";
}

// debounce real
let resizeTimeout;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(setupCanvas, 120);
});

function getPosition(e) {
  const rect = canvas.getBoundingClientRect();
  const point = e.touches ? e.touches[0] : e;

  return {
    x: point.clientX - rect.left,
    y: point.clientY - rect.top,
  };
}

function startDraw(e) {
  e.preventDefault();
  state.isDrawing = true;

  const { x, y } = getPosition(e);

  ctx.beginPath();
  ctx.moveTo(x, y);
}

function draw(e) {
  if (!state.isDrawing) return;

  e.preventDefault();

  const { x, y } = getPosition(e);

  ctx.lineTo(x, y);
  ctx.stroke();

  // só ativa quando realmente desenhou
  if (!state.hasDrawn) {
    state.hasDrawn = true;
    updateStatus();
  }
}

function endDraw() {
  state.isDrawing = false;
  ctx.beginPath();
}

function setupEvents() {
  const startEvents = ["mousedown", "touchstart"];
  const moveEvents = ["mousemove", "touchmove"];
  const endEvents = ["mouseup", "mouseleave", "touchend"];

  startEvents.forEach(evt => canvas.addEventListener(evt, startDraw, { passive: false }));
  moveEvents.forEach(evt => canvas.addEventListener(evt, draw, { passive: false }));
  endEvents.forEach(evt => canvas.addEventListener(evt, endDraw));
}

function updateStatus() {
  const active = state.hasDrawn;

  statusDot.classList.toggle("bg-green-500", active);
  statusDot.classList.toggle("bg-gray-400", !active);

  statusText.innerText = active
    ? "Assinatura capturada"
    : "Aguardando assinatura...";

  confirmBtn.disabled = !active;
  confirmBtn.classList.toggle("opacity-50", !active);
  confirmBtn.classList.toggle("cursor-not-allowed", !active);
  confirmBtn.classList.toggle("bg-blue-600", active);
}

function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  state.hasDrawn = false;

  signatureImg.classList.add("hidden"); // limpa preview também

  updateStatus();
}

function generateSignaturePreview() {
  console.log("CLICK OK");

  if (!state.hasDrawn) {
    alert("Assine antes de continuar");
    return;
  }

  const signatureImg = document.getElementById("signatureDrag");

  if (!signatureImg) {
    console.error("❌ Elemento #signatureDrag não encontrado");
    return;
  }

  const base64 = canvas.toDataURL("image/png");

  signatureImg.src = base64;
  signatureImg.classList.remove("hidden");

  signatureImg.style.position = "absolute";
  signatureImg.style.top = "50px";
  signatureImg.style.left = "50px";
  signatureImg.style.zIndex = "9999";

  console.log("✅ Assinatura aplicada no preview");
}

function enableDrag(element) {
  let offsetX = 0;
  let offsetY = 0;
  let isDragging = false;

  function start(e) {
    e.preventDefault();
    isDragging = true;

    const rect = element.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;

    offsetX = point.clientX - rect.left;
    offsetY = point.clientY - rect.top;

    document.addEventListener("mousemove", move);
    document.addEventListener("touchmove", move, { passive: false });

    document.addEventListener("mouseup", stop);
    document.addEventListener("touchend", stop);
  }

  function move(e) {
    if (!isDragging) return;

    e.preventDefault();

    const parent = element.parentElement.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;

    const x = point.clientX - parent.left - offsetX;
    const y = point.clientY - parent.top - offsetY;

    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
  }

  function stop() {
    isDragging = false;

    document.removeEventListener("mousemove", move);
    document.removeEventListener("touchmove", move);
  }

  element.addEventListener("mousedown", start);
  element.addEventListener("touchstart", start, { passive: false });
}

function setLoading(stateLoading) {
  confirmBtn.innerText = stateLoading
    ? "Gerando PDF..."
    : "Finalizar Assinatura →";

  confirmBtn.disabled = stateLoading;
}

async function handleConfirm() {
  if (!state.hasDrawn) {
    alert("Assine antes de continuar");
    return;
  }

  setLoading(true);

  try {
    const signatureBase64 = canvas.toDataURL("image/png");

    const signedPdfUrl = await addSignatureToPdf(
      state.contractFile,
      signatureBase64
    );

    localStorage.setItem("signedPdf", signedPdfUrl);

    window.location.href = "/received.html";

  } catch (err) {
    console.error("Erro ao gerar PDF:", err);
    alert("Erro ao gerar PDF.");
  } finally {
    setLoading(false);
  }
}

window.generateSignaturePreview = generateSignaturePreview;
window.handleConfirm = handleConfirm;
window.clearCanvas = clearCanvas;