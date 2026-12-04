// =========================================================================
// 1. DARK / LIGHT THEME TOGGLE
// =========================================================================
const htmlEl = document.documentElement;
const themeToggleBtn = document.getElementById("themeToggleBtn");
const savedTheme = localStorage.getItem("circuits_theme");
if (savedTheme === "light") {
  htmlEl.classList.remove("dark");
} else {
  htmlEl.classList.add("dark");
}

themeToggleBtn.addEventListener("click", () => {
  htmlEl.classList.toggle("dark");
  localStorage.setItem(
    "circuits_theme",
    htmlEl.classList.contains("dark") ? "dark" : "light",
  );
  drawTransientCurve();
});

// =========================================================================
// 2. MOBILE SIDEBAR TOGGLE
// =========================================================================
const sidebarNav = document.getElementById("sidebarNav");
document.getElementById("sidebarToggleBtn").addEventListener("click", () => {
  sidebarNav.classList.remove("-translate-x-full");
});
document.getElementById("closeSidebarBtn").addEventListener("click", () => {
  sidebarNav.classList.add("-translate-x-full");
});
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth < 1024) {
      sidebarNav.classList.add("-translate-x-full");
    }
  });
});

// =========================================================================
// 3. LIVE SEARCH & CATEGORY FILTERING
// =========================================================================
const searchInput = document.getElementById("searchInput");
const mobileSearchInput = document.getElementById("mobileSearchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const filterBtns = document.querySelectorAll(".filter-btn");
const contentCards = document.querySelectorAll(".content-card");
const visibleCountEl = document.getElementById("visibleCount");

let activeFilter = "all";
let searchQuery = "";

function applyFilters() {
  let shown = 0;
  const q = searchQuery.trim().toLowerCase();

  contentCards.forEach((card) => {
    const tags = (card.dataset.tags || "").toLowerCase();
    const text = card.textContent.toLowerCase();

    const matchesTag = activeFilter === "all" || tags.includes(activeFilter);
    const matchesQuery = !q || text.includes(q);

    if (matchesTag && matchesQuery) {
      card.classList.remove("card-hidden");
      shown++;
    } else {
      card.classList.add("card-hidden");
    }
  });

  visibleCountEl.textContent = `${shown} / ${contentCards.length}`;
  if (q) {
    clearSearchBtn.classList.remove("hidden");
  } else {
    clearSearchBtn.classList.add("hidden");
  }
}

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  mobileSearchInput.value = searchQuery;
  applyFilters();
});

mobileSearchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  searchInput.value = searchQuery;
  applyFilters();
});

clearSearchBtn.addEventListener("click", () => {
  searchQuery = "";
  searchInput.value = "";
  mobileSearchInput.value = "";
  applyFilters();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && searchQuery) {
    searchQuery = "";
    searchInput.value = "";
    mobileSearchInput.value = "";
    applyFilters();
  }
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => {
      b.classList.remove(
        "active",
        "bg-obsidian",
        "text-limeAccent",
        "dark:bg-limeAccent",
        "dark:text-obsidian",
        "font-semibold",
      );
      b.classList.add("bg-zinc-200", "dark:bg-zinc-800", "font-medium");
    });
    btn.classList.add(
      "active",
      "bg-obsidian",
      "text-limeAccent",
      "dark:bg-limeAccent",
      "dark:text-obsidian",
      "font-semibold",
    );
    btn.classList.remove("bg-zinc-200", "dark:bg-zinc-800", "font-medium");
    activeFilter = btn.dataset.filter;
    applyFilters();
  });
});

// =========================================================================
// 4. MASTERY CHECKLIST PERSISTENCE (localStorage)
// =========================================================================
const masteryCheckboxes = document.querySelectorAll(".mastery-chk");
const masteryBadge = document.getElementById("masteryBadge");

function updateMasteryUI() {
  let checkedCount = 0;
  masteryCheckboxes.forEach((cb) => {
    if (cb.checked) checkedCount++;
  });
  masteryBadge.textContent = `${checkedCount} / ${masteryCheckboxes.length}`;
}

masteryCheckboxes.forEach((cb) => {
  const saved = localStorage.getItem("circuits_mastery_" + cb.dataset.id);
  if (saved === "true") cb.checked = true;
  cb.addEventListener("change", () => {
    localStorage.setItem("circuits_mastery_" + cb.dataset.id, cb.checked);
    updateMasteryUI();
  });
});

document.getElementById("resetProgressBtn").addEventListener("click", () => {
  masteryCheckboxes.forEach((cb) => {
    cb.checked = false;
    localStorage.removeItem("circuits_mastery_" + cb.dataset.id);
  });
  updateMasteryUI();
});
updateMasteryUI();

// =========================================================================
// 5. SIMULATOR 1: PRACTICAL SOURCE OPERATING STATES (CLOSED / OPEN / SHORT)
// =========================================================================
let circuitStateMode = "closed";

function setCircuitStateMode(mode) {
  circuitStateMode = mode;
  ["closed", "open", "short"].forEach((m) => {
    const btn = document.getElementById(
      "btnState" + m.charAt(0).toUpperCase() + m.slice(1),
    );
    if (m === mode) {
      btn.className =
        "px-2.5 py-1 rounded-lg bg-obsidian text-limeAccent dark:bg-limeAccent dark:text-obsidian font-bold";
    } else {
      btn.className = "px-2.5 py-1 rounded-lg bg-zinc-300 dark:bg-zinc-800";
    }
  });

  const loadSliderGroup = document.getElementById("loadSliderGroup");
  const svgSwitchLine = document.getElementById("svgSwitchLine");
  const svgLoadBox = document.getElementById("svgLoadBox");
  const svgShortWire = document.getElementById("svgShortWire");

  if (mode === "open") {
    loadSliderGroup.classList.add("opacity-40", "pointer-events-none");
    svgSwitchLine.setAttribute("x2", "182");
    svgSwitchLine.setAttribute("y2", "18");
    svgLoadBox.classList.remove("hidden");
    svgShortWire.classList.add("hidden");
  } else if (mode === "short") {
    loadSliderGroup.classList.add("opacity-40", "pointer-events-none");
    svgSwitchLine.setAttribute("x2", "185");
    svgSwitchLine.setAttribute("y2", "32");
    svgLoadBox.classList.add("hidden");
    svgShortWire.classList.remove("hidden");
  } else {
    loadSliderGroup.classList.remove("opacity-40", "pointer-events-none");
    svgSwitchLine.setAttribute("x2", "185");
    svgSwitchLine.setAttribute("y2", "32");
    svgLoadBox.classList.remove("hidden");
    svgShortWire.classList.add("hidden");
  }

  updateSourceSim();
}

function updateSourceSim() {
  const Us = parseFloat(document.getElementById("rngUs").value);
  const R0 = parseFloat(document.getElementById("rngR0").value);
  const RL = parseFloat(document.getElementById("rngRL").value);

  document.getElementById("lblUs").textContent = `${Us.toFixed(0)} V`;
  document.getElementById("lblR0").textContent = `${R0.toFixed(1)} Ω`;
  document.getElementById("lblRL").textContent = `${RL.toFixed(2)} Ω`;
  document.getElementById("svgUsTxt").textContent = `${Us.toFixed(0)}V`;
  document.getElementById("svgR0Txt").textContent = `R0=${R0.toFixed(1)}Ω`;

  let I = 0,
    U = 0,
    Ps = 0,
    Pl = 0,
    dP = 0;

  if (circuitStateMode === "open") {
    I = 0;
    U = Us;
    Ps = 0;
    Pl = 0;
    dP = 0;
    document.getElementById("svgRLTxt").textContent = "OPEN";
  } else if (circuitStateMode === "short") {
    I = Us / R0;
    U = 0;
    Ps = Us * I;
    Pl = 0;
    dP = Ps;
    document.getElementById("svgRLTxt").textContent = "SHORT";
  } else {
    I = Us / (R0 + RL);
    U = I * RL;
    Ps = Us * I;
    Pl = U * I;
    dP = I * I * R0;
    document.getElementById("svgRLTxt").textContent = `${RL.toFixed(1)}Ω`;
  }

  document.getElementById("svgITxt").textContent = `I = ${I.toFixed(2)} A`;
  document.getElementById("outI").textContent = `${I.toFixed(2)} A`;
  document.getElementById("outU").textContent = `${U.toFixed(2)} V`;
  document.getElementById("outPs").textContent = `${Ps.toFixed(1)} W`;
  document.getElementById("outPl").textContent =
    `${Pl.toFixed(1)}W / ${dP.toFixed(1)}W`;
}
updateSourceSim();

// =========================================================================
// 6. SIMULATOR 2: SOURCE TRANSFORMATION CONVERTER
// =========================================================================
let stMode = "v2i";

function setStMode(mode) {
  stMode = mode;
  const btnV2I = document.getElementById("btnStV2I");
  const btnI2V = document.getElementById("btnStI2V");
  const lbl = document.getElementById("stInputLabel");

  if (mode === "v2i") {
    btnV2I.className =
      "px-2.5 py-1 rounded-lg bg-obsidian text-limeAccent dark:bg-limeAccent dark:text-obsidian font-bold";
    btnI2V.className = "px-2.5 py-1 rounded-lg bg-zinc-300 dark:bg-zinc-800";
    lbl.textContent = "Input Voltage Source U_S (V):";
  } else {
    btnI2V.className =
      "px-2.5 py-1 rounded-lg bg-obsidian text-limeAccent dark:bg-limeAccent dark:text-obsidian font-bold";
    btnV2I.className = "px-2.5 py-1 rounded-lg bg-zinc-300 dark:bg-zinc-800";
    lbl.textContent = "Input Current Source I_S (A):";
  }
  calcST();
}

function calcST() {
  const val = parseFloat(document.getElementById("stInputVal").value) || 0;
  const R = Math.max(
    0.01,
    parseFloat(document.getElementById("stResVal").value) || 1,
  );
  const RL = Math.max(
    0,
    parseFloat(document.getElementById("stLoadVal").value) || 0,
  );

  const titleEl = document.getElementById("stResultTitle");
  const eqEl = document.getElementById("stResultEq");
  const extEl = document.getElementById("stExternalCheck");

  let Us = 0,
    Is = 0;
  if (stMode === "v2i") {
    Us = val;
    Is = Us / R;
    titleEl.textContent = "Equivalent Practical Current Source:";
    eqEl.innerHTML = `I<sub>S</sub> = U<sub>S</sub> / R = ${Us.toFixed(2)} / ${R.toFixed(2)} = <strong>${Is.toFixed(3)} A</strong> in parallel with R' = <strong>${R.toFixed(2)} &Omega;</strong>`;
  } else {
    Is = val;
    Us = Is * R;
    titleEl.textContent = "Equivalent Practical Voltage Source:";
    eqEl.innerHTML = `U<sub>S</sub> = I<sub>S</sub> &times; R = ${Is.toFixed(2)} &times; ${R.toFixed(2)} = <strong>${Us.toFixed(3)} V</strong> in series with R' = <strong>${R.toFixed(2)} &Omega;</strong>`;
  }

  const IL = Us / (R + RL);
  const UL = IL * RL;
  extEl.innerHTML = `External Load Verification (R<sub>L</sub> = ${RL.toFixed(2)} &Omega;): Load Current I<sub>L</sub> = <strong>${IL.toFixed(3)} A</strong>, Load Voltage U<sub>L</sub> = <strong>${UL.toFixed(3)} V</strong> (Identical in both models!)`;
}
calcST();

// =========================================================================
// 7. SIMULATOR 3: THREE-ELEMENT TRANSIENT RESPONSE PLOTTER
// =========================================================================
function setTransientPreset(preset) {
  if (preset === "rc_charge") {
    document.getElementById("trF0").value = 0;
    document.getElementById("trFinf").value = 10;
    document.getElementById("trTau").value = 1.0;
  } else if (preset === "rc_discharge") {
    document.getElementById("trF0").value = 12;
    document.getElementById("trFinf").value = 0;
    document.getElementById("trTau").value = 0.5;
  } else if (preset === "rl_step") {
    document.getElementById("trF0").value = 1;
    document.getElementById("trFinf").value = 5;
    document.getElementById("trTau").value = 0.2;
  }
  drawTransientCurve();
}

function drawTransientCurve() {
  const f0 = parseFloat(document.getElementById("trF0").value) || 0;
  const finf = parseFloat(document.getElementById("trFinf").value) || 0;
  const tau = Math.max(
    0.01,
    parseFloat(document.getElementById("trTau").value) || 1,
  );

  const diff = f0 - finf;
  const signStr =
    diff >= 0 ? `+ ${diff.toFixed(2)}` : `- ${Math.abs(diff).toFixed(2)}`;
  document.getElementById("trFormulaText").textContent =
    `f(t) = ${finf.toFixed(2)} ${signStr} · exp(-t / ${tau.toFixed(2)})`;

  const f1 = finf + diff * Math.exp(-1);
  const f3 = finf + diff * Math.exp(-3);
  const f5 = finf + diff * Math.exp(-5);

  document.getElementById("trVal1Tau").textContent = f1.toFixed(2);
  document.getElementById("trVal3Tau").textContent = f3.toFixed(2);
  document.getElementById("trVal5Tau").textContent = f5.toFixed(2);

  const svg = document.getElementById("transientSvg");
  const W = 460,
    H = 210;
  const padL = 48,
    padR = 20,
    padT = 20,
    padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const minVal = Math.min(f0, finf, 0);
  const maxVal = Math.max(f0, finf, 1);
  const span = Math.max(0.5, maxVal - minVal);
  const yMin = minVal - span * 0.12;
  const yMax = maxVal + span * 0.12;

  const tMax = 5.5 * tau;
  const mapX = (t) => padL + (t / tMax) * plotW;
  const mapY = (val) => padT + plotH - ((val - yMin) / (yMax - yMin)) * plotH;

  const isDark = htmlEl.classList.contains("dark");
  const axisColor = isDark ? "#52525B" : "#A1A1AA";
  const curveColor = isDark ? "#D7FF00" : "#15803D";
  const textColor = isDark ? "#E4E4E7" : "#18181B";
  const guideColor = isDark ? "#3F3F46" : "#D4D4D8";

  let pathD = "";
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * tMax;
    const val = finf + diff * Math.exp(-t / tau);
    const x = mapX(t).toFixed(1);
    const y = mapY(val).toFixed(1);
    pathD += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }

  const yZero = mapY(0).toFixed(1);
  const yInf = mapY(finf).toFixed(1);
  const y0 = mapY(f0).toFixed(1);
  const x1Tau = mapX(tau).toFixed(1);
  const y1Tau = mapY(f1).toFixed(1);
  const x5Tau = mapX(5 * tau).toFixed(1);

  svg.innerHTML = `
        <!-- Grid / Steady-State Asymptote -->
        <line x1="${padL}" y1="${yInf}" x2="${W - padR}" y2="${yInf}" stroke="${guideColor}" stroke-dasharray="5 4" stroke-width="1.2"/>
        <text x="${W - padR - 4}" y="${yInf - 5}" text-anchor="end" font-size="9" fill="${textColor}">f(∞) = ${finf.toFixed(1)}</text>

        <!-- 1 Tau Vertical Guide -->
        <line x1="${x1Tau}" y1="${padT}" x2="${x1Tau}" y2="${H - padB}" stroke="${guideColor}" stroke-dasharray="3 3" stroke-width="1"/>
        <text x="${x1Tau}" y="${H - 10}" text-anchor="middle" font-size="9" fill="${textColor}">1τ (${tau.toFixed(2)}s)</text>

        <!-- 5 Tau Vertical Guide -->
        <line x1="${x5Tau}" y1="${padT}" x2="${x5Tau}" y2="${H - padB}" stroke="${guideColor}" stroke-dasharray="3 3" stroke-width="1"/>
        <text x="${x5Tau}" y="${H - 10}" text-anchor="middle" font-size="9" fill="${textColor}">5τ</text>

        <!-- Axes -->
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="${axisColor}" stroke-width="1.5"/>
        <line x1="${padL}" y1="${yZero}" x2="${W - padR}" y2="${yZero}" stroke="${axisColor}" stroke-width="1.5"/>
        <text x="${padL - 6}" y="${y0}" text-anchor="end" dominant-baseline="middle" font-size="9" fill="${textColor}">f(0+)=${f0.toFixed(1)}</text>
        <text x="${padL - 6}" y="${yZero}" text-anchor="end" dominant-baseline="middle" font-size="9" fill="${textColor}">0</text>
        <text x="${W - padR}" y="${yZero - 5}" text-anchor="end" font-size="9" fill="${textColor}">t (s)</text>

        <!-- Exponential Curve -->
        <path d="${pathD}" fill="none" stroke="${curveColor}" stroke-width="2.6" stroke-linecap="round"/>

        <!-- Key Markers -->
        <circle cx="${padL}" cy="${y0}" r="4" fill="${curveColor}"/>
        <circle cx="${x1Tau}" cy="${y1Tau}" r="4" fill="${curveColor}"/>
      `;
}
drawTransientCurve();
applyFilters();
