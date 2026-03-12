// ── Config ────────────────────────────────────────────────
const API_BASE = "";

// ── DOM Refs ──────────────────────────────────────────────
const canvas      = document.getElementById("drawCanvas");
const ctx         = canvas.getContext("2d");
const brushSlider = document.getElementById("brushSize");
const brushValEl  = document.getElementById("brushVal");
const undoBtn     = document.getElementById("undoBtn");
const clearBtn    = document.getElementById("clearBtn");
const predictBtn  = document.getElementById("predictBtn");
const digitEl     = document.getElementById("predictedDigit");
const confEl      = document.getElementById("confVal");
const statusEl    = document.getElementById("statusMsg");
const probListEl  = document.getElementById("probList");

// ── State ─────────────────────────────────────────────────
let isDrawing = false;
let brushSize = 18;
let history   = [];   // undo stack (ImageData snapshots)

// ── Canvas Init ───────────────────────────────────────────
function initCanvas() {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap   = "round";
  ctx.lineJoin  = "round";
  pushHistory();
}

function pushHistory() {
  history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  if (history.length > 40) history.shift();
}

// ── Pointer Helpers ───────────────────────────────────────
function getXY(e) {
  const r  = canvas.getBoundingClientRect();
  const sx = canvas.width  / r.width;
  const sy = canvas.height / r.height;
  const src = e.touches ? e.touches[0] : e;
  return {
    x: (src.clientX - r.left) * sx,
    y: (src.clientY - r.top)  * sy,
  };
}

// ── Draw Events ───────────────────────────────────────────
function onStart(e) {
  e.preventDefault();
  isDrawing = true;
  canvas.classList.add("active");
  const { x, y } = getXY(e);
  // Paint a dot on click/tap
  ctx.beginPath();
  ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y);
}

function onMove(e) {
  if (!isDrawing) return;
  e.preventDefault();
  const { x, y } = getXY(e);
  ctx.lineWidth   = brushSize;
  ctx.strokeStyle = "#ffffff";
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
}

function onStop() {
  if (!isDrawing) return;
  isDrawing = false;
  canvas.classList.remove("active");
  ctx.beginPath();
  pushHistory();
}

canvas.addEventListener("mousedown",  onStart);
canvas.addEventListener("mousemove",  onMove);
canvas.addEventListener("mouseup",    onStop);
canvas.addEventListener("mouseleave", onStop);
canvas.addEventListener("touchstart", onStart, { passive: false });
canvas.addEventListener("touchmove",  onMove,  { passive: false });
canvas.addEventListener("touchend",   onStop);

// ── Toolbar Controls ──────────────────────────────────────
brushSlider.addEventListener("input", () => {
  brushSize = parseInt(brushSlider.value);
  brushValEl.textContent = brushSize;
});

undoBtn.addEventListener("click", () => {
  if (history.length <= 1) return;
  history.pop();
  ctx.putImageData(history[history.length - 1], 0, 0);
});

clearBtn.addEventListener("click", () => {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  pushHistory();
  resetOutput();
});

// ── Reset Output ──────────────────────────────────────────
function resetOutput() {
  digitEl.textContent  = "?";
  confEl.textContent   = "—";
  statusEl.textContent = "Draw a digit and press predict";
  probListEl.innerHTML = "";
}

// ── Predict ───────────────────────────────────────────────
predictBtn.addEventListener("click", runPredict);

async function runPredict() {
  // Guard: check canvas isn't blank
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const hasContent = pixels.some((v, i) => i % 4 !== 3 && v > 10);
  if (!hasContent) {
    statusEl.textContent = "Canvas is empty — draw something first!";
    return;
  }

  predictBtn.classList.add("loading");
  predictBtn.textContent = "RUNNING...";
  statusEl.textContent = "Sending to model...";

  try {
    // Convert canvas → base64 PNG
    const base64 = canvas.toDataURL("image/png").split(",")[1];

    const res = await fetch(`${API_BASE}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64 }),
    });

    if (!res.ok) throw new Error(`Server error: ${res.status}`);

    const data = await res.json();
    // Expected: { digit: int, confidence: float, probabilities: float[10] }
    renderResult(data);

  } catch (err) {
    console.error(err);
    statusEl.textContent = `Error: ${err.message}`;
  } finally {
    predictBtn.classList.remove("loading");
    predictBtn.textContent = "PREDICT →";
  }
}

// ── Render Result ─────────────────────────────────────────
function renderResult({ digit, confidence, probabilities }) {
  // Animate digit
  digitEl.classList.remove("pop");
  void digitEl.offsetWidth; // reflow to restart animation
  digitEl.textContent = digit;
  digitEl.classList.add("pop");

  // Confidence
  const pct = (confidence * 100).toFixed(1);
  confEl.textContent   = `${pct}%`;
  statusEl.textContent = confidence > 0.9
    ? "High confidence prediction"
    : confidence > 0.6
    ? "Moderate confidence"
    : "Low confidence — try redrawing";

  // Build probability bars
  renderBars(probabilities, digit);
}

function renderBars(probs, topDigit) {
  // Sort indices by probability descending to find 2nd place
  const sorted = [...probs.map((p, i) => ({ p, i }))]
    .sort((a, b) => b.p - a.p);
  const secondDigit = sorted[1].i;

  probListEl.innerHTML = "";

  probs.forEach((prob, i) => {
    const pct  = (prob * 100).toFixed(1);
    const isTop    = i === topDigit;
    const isSecond = i === secondDigit && !isTop;

    const row = document.createElement("div");
    row.className = `prob-row${isTop ? " top" : isSecond ? " second" : ""}`;
    row.innerHTML = `
      <span class="p-label">${i}</span>
      <div class="p-track"><div class="p-fill" data-pct="${pct}"></div></div>
      <span class="p-pct">${pct}%</span>
    `;
    probListEl.appendChild(row);
  });

  // Animate bars after DOM insert
  requestAnimationFrame(() => {
    probListEl.querySelectorAll(".p-fill").forEach(el => {
      el.style.width = el.dataset.pct + "%";
    });
  });
}

// ── Boot ──────────────────────────────────────────────────
initCanvas();