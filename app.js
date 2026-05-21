const clients = [
  {
    name: "Akwaaba Agro Processing",
    sector: "Agribusiness",
    region: "Greater Accra",
    score: 65,
    next: "Install monthly utility and waste tracking before lender review."
  },
  {
    name: "Volta Solar Cold Chain",
    sector: "Renewable Energy",
    region: "Eastern",
    score: 82,
    next: "Prepare impact memo and customer contract evidence."
  },
  {
    name: "Kumasi Textiles Works",
    sector: "Manufacturing",
    region: "Ashanti",
    score: 57,
    next: "Document worker safety controls and governance approvals."
  }
];

const financeProducts = {
  loan: {
    title: "Bankable SME loan package",
    copy: "Best for revenue-generating SMEs that can show audited or management accounts, basic ESG controls, and a clear use of funds.",
    terms: "Working capital plus cleaner equipment upgrade.",
    checklist: [
      "12 months bank statements or management accounts",
      "Use-of-funds schedule and repayment plan",
      "ESG risk register with mitigation owners"
    ]
  },
  grant: {
    title: "Catalytic grant readiness pack",
    copy: "Best for SMEs piloting climate-smart operations, youth employment, circular economy models, or community supplier programmes.",
    terms: "Co-funding for technical assistance and pilots.",
    checklist: [
      "Baseline impact indicators",
      "Procurement and implementation plan",
      "Monitoring evidence for jobs, emissions, and inclusion"
    ]
  },
  impact: {
    title: "Impact investor preparation",
    copy: "Best for scalable SMEs with strong governance, recurring revenue, measurable impact, and a clear expansion thesis.",
    terms: "Growth capital with ESG-linked reporting.",
    checklist: [
      "Investment teaser and financial model",
      "Board, tax, and compliance records",
      "Quarterly impact dashboard"
    ]
  }
};

const form = document.querySelector("#assessmentForm");
const envInput = document.querySelector("#environmentScore");
const socInput = document.querySelector("#socialScore");
const govInput = document.querySelector("#governanceScore");
const financeNeed = document.querySelector("#financeNeed");
const pipelineGrid = document.querySelector("#pipelineGrid");
const scoreCanvas = document.querySelector("#scoreRing");
const scoreContext = scoreCanvas ? scoreCanvas.getContext("2d") : null;
const toast = document.querySelector("#toast");
const reportDialog = document.querySelector("#reportDialog");
const reportPreview = document.querySelector("#reportPreview");
const savingsForm = document.querySelector("#savingsForm");
const healthForm = document.querySelector("#healthForm");
const carbonForm = document.querySelector("#carbonForm");
let latestReport = "";

function formatGhs(value) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 0
  }).format(value);
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function readinessText(score) {
  if (score >= 80) return "Investor ready";
  if (score >= 65) return "Growth ready";
  if (score >= 50) return "Improvement needed";
  return "Early stage";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function recommendationFor(env, soc, gov) {
  const lowest = Math.min(env, soc, gov);
  if (lowest === gov) return "Strengthen governance records, tax documentation, board approvals, and basic finance controls before outreach.";
  if (lowest === soc) return "Document worker safety, payroll, community concerns, and supplier practices before approaching funders.";
  return "Add monthly energy, water, and waste records before approaching lenders.";
}

function drawScore(score) {
  if (!scoreCanvas || !scoreContext) return;
  const size = scoreCanvas.width;
  const center = size / 2;
  const radius = 50;
  scoreContext.clearRect(0, 0, size, size);
  scoreContext.lineWidth = 12;
  scoreContext.strokeStyle = "#e5ece8";
  scoreContext.beginPath();
  scoreContext.arc(center, center, radius, 0, Math.PI * 2);
  scoreContext.stroke();

  scoreContext.strokeStyle = score >= 75 ? "#2d8a57" : score >= 55 ? "#d79b2b" : "#b55262";
  scoreContext.lineCap = "round";
  scoreContext.beginPath();
  scoreContext.arc(center, center, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (score / 100));
  scoreContext.stroke();

  scoreContext.fillStyle = "#17211d";
  scoreContext.font = "800 22px Inter, system-ui, sans-serif";
  scoreContext.textAlign = "center";
  scoreContext.textBaseline = "middle";
  scoreContext.fillText(`${score}%`, center, center);
}

function updateAssessment() {
  if (!envInput || !socInput || !govInput) return;
  const env = Number(envInput.value);
  const soc = Number(socInput.value);
  const gov = Number(govInput.value);
  const score = Math.round(env * 0.36 + soc * 0.32 + gov * 0.32);

  const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  };

  setText("#environmentValue", env);
  setText("#socialValue", soc);
  setText("#governanceValue", gov);
  setText("#envBreakdown", env);
  setText("#socBreakdown", soc);
  setText("#govBreakdown", gov);
  setText("#scoreTitle", `${score}%`);
  setText("#portfolioScore", score + 3);
  setText("#readinessLabel", readinessText(score));
  setText("#recommendation", recommendationFor(env, soc, gov));
  setText("#indicativeAsk", formatGhs(Number((financeNeed && financeNeed.value) || 0)));

  drawScore(score);
}

function renderChecklist(productKey = "loan") {
  if (!document.querySelector("#financeChecklist")) return;
  const product = financeProducts[productKey];
  document.querySelector("#productTitle").textContent = product.title;
  document.querySelector("#productCopy").textContent = product.copy;
  document.querySelector("#termsCopy").textContent = product.terms;
  document.querySelector("#financeChecklist").innerHTML = product.checklist
    .map((item, index) => {
      const checked = index < 2 ? "checked" : "";
      return `<label><input type="checkbox" ${checked} /> ${item}</label>`;
    })
    .join("");
}

function renderPipeline() {
  if (!pipelineGrid) return;
  pipelineGrid.innerHTML = clients
    .map((client) => {
      return `
        <article class="pipeline-card">
          <h3>${escapeHtml(client.name)}</h3>
          <div class="pipeline-meta">
            <span>${escapeHtml(client.sector)}</span>
            <span>${escapeHtml(client.region)}</span>
          </div>
          <div class="progress-track" aria-label="${client.score}% readiness">
            <div class="progress-fill" style="width: ${client.score}%"></div>
          </div>
          <p class="next-step">${escapeHtml(client.next)}</p>
        </article>
      `;
    })
    .join("");
}

function updateSavingsPot() {
  if (!savingsForm) return;

  const target = Number(document.querySelector("#potTarget").value || 0);
  const current = Number(document.querySelector("#potCurrent").value || 0);
  const monthly = Number(document.querySelector("#potMonthly").value || 0);
  const percent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const remaining = Math.max(0, target - current);
  const months = monthly > 0 ? Math.ceil(remaining / monthly) : 0;
  const credits = 420 + Math.min(380, Math.round(percent * 3.2));

  const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  };

  setText("#potPercent", `${percent}%`);
  setText("#creditScore", credits);
  setText("#potStatus", percent >= 85 ? "Almost funded" : percent >= 45 ? "On track" : "Needs discipline");
  setText("#potAdvice", remaining === 0 ? "This pot is fully funded. Move the next surplus into another resilience goal." : `Keep this monthly contribution for ${months} months to reach the target.`);

  const fill = document.querySelector("#potFill");
  if (fill) fill.style.width = `${percent}%`;
}

function updateBusinessHealth() {
  if (!healthForm) return;

  const revenue = Number(document.querySelector("#monthlyRevenue").value || 0);
  const costs = Number(document.querySelector("#monthlyCosts").value || 0);
  const cash = Number(document.querySelector("#cashBalance").value || 0);
  const debt = Number(document.querySelector("#debtPayment").value || 0);
  const profit = revenue - costs;
  const runway = profit >= 0 ? 24 : Math.max(0, Math.floor(cash / Math.abs(profit || 1)));
  const margin = revenue > 0 ? profit / revenue : 0;
  const cover = debt > 0 ? Math.max(0, profit / debt) : 9.9;
  const alerts = [margin < 0.2, cover < 1.5, runway < 6].filter(Boolean).length;
  const grade = margin >= 0.3 && cover >= 2 && runway >= 9 ? "A" : margin >= 0.18 && cover >= 1.25 && runway >= 6 ? "B+" : "C";

  document.querySelector("#healthGrade").textContent = grade;
  document.querySelector("#runwayMonths").textContent = `${Math.min(runway, 24)}m`;
  document.querySelector("#debtCover").textContent = `${cover.toFixed(1)}x`;
  document.querySelector("#riskAlerts").textContent = alerts;
  document.querySelector("#healthStatus").textContent = grade === "A" ? "Ready for growth finance" : grade === "B+" ? "Stable but watch margin" : "Needs advisor attention";

  const advice = [];
  if (margin < 0.2) advice.push("Review pricing and direct costs to rebuild gross margin.");
  if (cover < 1.5) advice.push("Delay new debt until operating cashflow improves.");
  if (runway < 6) advice.push("Build an emergency saving pot before expansion spending.");
  if (!advice.length) advice.push("Prepare a lender pack while the health profile is strong.");

  document.querySelector("#healthAdvice").innerHTML = advice.map((item) => `<label><input type="checkbox" /> ${escapeHtml(item)}</label>`).join("");
}

function updateCarbonTracker() {
  if (!carbonForm) return;

  const fuelLitres = Number(document.querySelector("#scopeOneFuel").value || 0);
  const powerKwh = Number(document.querySelector("#scopeTwoPower").value || 0);
  const logisticsKm = Number(document.querySelector("#scopeThreeLogistics").value || 0);
  const goodsSpend = Number(document.querySelector("#scopeThreeGoods").value || 0);

  const scopeOne = fuelLitres * 2.68 / 1000;
  const scopeTwo = powerKwh * 0.4 / 1000;
  const scopeThree = logisticsKm * 0.62 / 1000 + goodsSpend * 0.000115;
  const total = scopeOne + scopeTwo + scopeThree;

  const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  };

  setText("#scopeOneValue", `${scopeOne.toFixed(1)} tCO2e`);
  setText("#scopeTwoValue", `${scopeTwo.toFixed(1)} tCO2e`);
  setText("#scopeThreeValue", `${scopeThree.toFixed(1)} tCO2e`);
  setText("#totalCarbon", total.toFixed(1));

  const setWidth = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.style.width = total > 0 ? `${Math.max(4, Math.round((value / total) * 100))}%` : "0%";
  };

  setWidth(".scope-one-fill", scopeOne);
  setWidth(".scope-two-fill", scopeTwo);
  setWidth(".scope-three-fill", scopeThree);
}

function buildReport() {
  const score = document.querySelector("#scoreTitle") ? document.querySelector("#scoreTitle").textContent : "Not assessed";
  const activeProduct = document.querySelector(".segmented-control button.active")
    ? document.querySelector(".segmented-control button.active").textContent
    : "SME Loan";
  const checklist = Array.from(document.querySelectorAll("#financeChecklist label"))
    .map((item) => `- ${item.textContent.trim()}`)
    .join("\n") || "- ESG evidence checklist\n- Financial records\n- Use-of-funds schedule";

  return `ESG FINANCE GHANA - SME CLIENT BRIEF

Client: ${document.querySelector("#smeName") ? document.querySelector("#smeName").value : "Selected SME"}
Sector: ${document.querySelector("#sector") ? document.querySelector("#sector").value : "SME"}
Region: ${document.querySelector("#region") ? document.querySelector("#region").value : "Ghana"}
Finance Need: ${formatGhs(Number((financeNeed && financeNeed.value) || 0))}
Readiness Score: ${score} (${document.querySelector("#readinessLabel") ? document.querySelector("#readinessLabel").textContent : "Pending"})

ESG Breakdown
- Environment evidence: ${envInput ? envInput.value : "Pending"}/100
- Worker and community practice: ${socInput ? socInput.value : "Pending"}/100
- Governance and records: ${govInput ? govInput.value : "Pending"}/100

Recommended Capital Pathway
${activeProduct}: ${document.querySelector("#productTitle") ? document.querySelector("#productTitle").textContent : "Finance readiness pathway"}
${document.querySelector("#productCopy") ? document.querySelector("#productCopy").textContent : "Prepare SME records, ESG evidence, and a practical use-of-funds case."}

Required Evidence
${checklist}

Priority Advisor Action
${document.querySelector("#recommendation") ? document.querySelector("#recommendation").textContent : "Complete ESG assessment and verify finance evidence."}
`;
}

if (form) form.addEventListener("input", updateAssessment);
if (savingsForm) savingsForm.addEventListener("input", updateSavingsPot);
if (healthForm) healthForm.addEventListener("input", updateBusinessHealth);
if (carbonForm) carbonForm.addEventListener("input", updateCarbonTracker);

document.querySelectorAll(".segmented-control button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segmented-control button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderChecklist(button.dataset.product);
  });
});

const openReport = () => {
  latestReport = buildReport();
  if (reportPreview) reportPreview.textContent = latestReport;
  if (reportDialog) reportDialog.showModal();
};

if (document.querySelector("#createReport")) document.querySelector("#createReport").addEventListener("click", openReport);
if (document.querySelector("#exportBrief")) document.querySelector("#exportBrief").addEventListener("click", openReport);

if (document.querySelector("#downloadReport")) document.querySelector("#downloadReport").addEventListener("click", () => {
  const blob = new Blob([latestReport || buildReport()], { type: "text/plain" });
  const link = document.createElement("a");
  const name = ((document.querySelector("#smeName") && document.querySelector("#smeName").value) || "sme-client").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  link.href = URL.createObjectURL(blob);
  link.download = `${name}-esg-finance-brief.txt`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("Client brief downloaded.");
});

if (document.querySelector("#addClient")) document.querySelector("#addClient").addEventListener("click", () => {
  const name = (document.querySelector("#smeName") && document.querySelector("#smeName").value) || "New SME Client";
  const sector = (document.querySelector("#sector") && document.querySelector("#sector").value) || "SME";
  const region = (document.querySelector("#region") && document.querySelector("#region").value) || "Ghana";
  const score = document.querySelector("#scoreTitle") ? Number(document.querySelector("#scoreTitle").textContent.replace("%", "")) : 64;
  clients.unshift({
    name,
    sector,
    region,
    score,
    next: document.querySelector("#recommendation") ? document.querySelector("#recommendation").textContent : "Complete client assessment."
  });
  renderPipeline();
  showToast(`${name} added to the consulting pipeline.`);
});

renderChecklist();
renderPipeline();
updateAssessment();
updateSavingsPot();
updateBusinessHealth();
updateCarbonTracker();
