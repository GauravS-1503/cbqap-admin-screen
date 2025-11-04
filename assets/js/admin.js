// Basic state / store (localStorage-backed)
const defaultData = {
  enrolments: [
    { id: "E001", center: "Tata Memorial Hospital", program: "Tumor Markers", module: "Tumor Markers Panel A", cycle: "Q4", year: 2025, status: "Approved", email: "demo@tmh.gov.in" },
    { id: "E002", center: "ACTREC", program: "Electrophoresis", module: "SPEP", cycle: "Q4", year: 2025, status: "Sample Dispatched", email: "actrec@example.org" },
    { id: "E003", center: "AIIMS Delhi", program: "Tumor Markers", module: "Tumor Markers Panel B", cycle: "Q4", year: 2025, status: "Applied", email: "aiims@example.org" }
  ],
  results: {
    "Tumor Markers": [
      { center: "Tata Memorial Hospital", analyte: "AFP", value: 6.5, unit: "ng/mL", cycle: "Q4", year: 2025 },
      { center: "AIIMS Delhi", analyte: "AFP", value: 7.2, unit: "ng/mL", cycle: "Q4", year: 2025 },
      { center: "Tata Memorial Hospital", analyte: "CEA", value: 2.1, unit: "ng/mL", cycle: "Q4", year: 2025 },
      { center: "AIIMS Delhi", analyte: "CEA", value: 2.6, unit: "ng/mL", cycle: "Q4", year: 2025 }
    ],
    "Electrophoresis": [
      { center: "Tata Memorial Hospital", fraction: "Albumin", value: 55.0, unit: "%", cycle: "Q4", year: 2025 },
      { center: "ACTREC", fraction: "Albumin", value: 53.5, unit: "%", cycle: "Q4", year: 2025 },
      { center: "Tata Memorial Hospital", fraction: "Gamma", value: 16.0, unit: "%", cycle: "Q4", year: 2025 },
      { center: "ACTREC", fraction: "Gamma", value: 17.2, unit: "%", cycle: "Q4", year: 2025 }
    ]
  }
};

const KEY = "eqasAdminData";
function loadData() {
  try { return JSON.parse(localStorage.getItem(KEY)) || structuredClone(defaultData); }
  catch (e) { return structuredClone(defaultData); }
}
function saveData(data) { localStorage.setItem(KEY, JSON.stringify(data)); }

let state = loadData();

function $(sel) { return document.querySelector(sel); }
function $all(sel) { return [...document.querySelectorAll(sel)]; }
function showView(name) {
  $all(".card").forEach(el => el.classList.add("hidden"));
  $("#view-" + name).classList.remove("hidden");
  $all(".nav-btn").forEach(b => b.classList.remove("bg-slate-900","text-white"));
  $all(`[data-view="${name}"]`).forEach(b => b.classList.add("bg-slate-900","text-white"));
}

const STATUS_BADGE = {
  "Applied": "badge-applied",
  "Approved": "badge-approved",
  "Sample Dispatched": "badge-dispatched",
  "Upload Result": "badge-upload",
  "Assessment in process": "badge-assessment",
  "Download Results": "badge-download"
};

function renderEnrolments() {
  const tbody = $("#enrolments-body");
  const prog = $("#filter-program").value;
  const stat = $("#filter-status").value;
  tbody.innerHTML = "";

  state.enrolments
    .filter(e => !prog || e.program === prog)
    .filter(e => !stat || e.status === stat)
    .forEach(e => {
      const tr = document.createElement("tr");
      tr.className = "border-b hover:bg-slate-50";
      tr.innerHTML = `
        <td class="px-3 py-2">${e.center}</td>
        <td class="px-3 py-2">${e.program}</td>
        <td class="px-3 py-2">${e.module}</td>
        <td class="px-3 py-2">${e.cycle}</td>
        <td class="px-3 py-2">${e.year}</td>
        <td class="px-3 py-2"><span class="table-badge ${STATUS_BADGE[e.status]||''}">${e.status}</span></td>
        <td class="px-3 py-2">
          <div class="flex gap-2">
            <button class="px-2 py-1 text-xs rounded bg-slate-900 text-white" data-act="advance" data-id="${e.id}">Next</button>
            <button class="px-2 py-1 text-xs rounded bg-slate-100" data-act="edit" data-id="${e.id}">Edit</button>
            <button class="px-2 py-1 text-xs rounded bg-red-50 text-red-700" data-act="delete" data-id="${e.id}">Delete</button>
          </div>
        </td>`;
      tbody.appendChild(tr);
    });
}

function advanceStatus(current) {
  const flow = ["Applied","Approved","Sample Dispatched","Upload Result","Assessment in process","Download Results"];
  const idx = flow.indexOf(current);
  return flow[Math.min(idx + 1, flow.length - 1)];
}

$("#filter-program").addEventListener("change", renderEnrolments);
$("#filter-status").addEventListener("change", renderEnrolments);

$("#btn-add-enrol").addEventListener("click", () => {
  const id = "E" + String(Math.floor(Math.random()*9000)+1000);
  const center = prompt("Center name?","New Center");
  if (!center) return;
  const program = prompt("Program (Tumor Markers / Electrophoresis)","Tumor Markers");
  const module = program === "Electrophoresis" ? "SPEP" : "Tumor Markers Panel A";
  const cycle = "Q4";
  const year = new Date().getFullYear();
  state.enrolments.push({ id, center, program, module, cycle, year, status:"Applied", email:"" });
  saveData(state); renderEnrolments(); populateReportCenters();
});

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-act]"); if (!btn) return;
  const id = btn.getAttribute("data-id");
  const act = btn.getAttribute("data-act");
  const idx = state.enrolments.findIndex(x => x.id === id);
  if (idx === -1) return;
  if (act === "advance") {
    state.enrolments[idx].status = advanceStatus(state.enrolments[idx].status);
    saveData(state); renderEnrolments();
  } else if (act === "edit") {
    const curr = state.enrolments[idx];
    const center = prompt("Center?", curr.center) || curr.center;
    const program = prompt("Program?", curr.program) || curr.program;
    const module = prompt("Module?", curr.module) || curr.module;
    const email = prompt("Email?", curr.email||"") || curr.email;
    state.enrolments[idx] = {...curr, center, program, module, email};
    saveData(state); renderEnrolments(); populateReportCenters();
  } else if (act === "delete") {
    if (confirm("Delete enrolment?")) {
      state.enrolments.splice(idx,1); saveData(state); renderEnrolments(); populateReportCenters();
    }
  }
});

$("#enrolments-csv").addEventListener("change", (e) => {
  const file = e.target.files[0]; if (!file) return;
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (res) => {
      const rows = res.data;
      rows.forEach(r => {
        const id = r.id || ("E" + String(Math.floor(Math.random()*9000)+1000));
        state.enrolments.push({
          id,
          center: r.center || r.Center || "Center",
          program: r.program || r.Program || "Tumor Markers",
          module: r.module || r.Module || "",
          cycle: r.cycle || r.Cycle || "Q4",
          year: Number(r.year || r.Year || new Date().getFullYear()),
          status: r.status || r.Status || "Applied",
          email: r.email || r.Email || ""
        });
      });
      saveData(state); renderEnrolments(); populateReportCenters();
      e.target.value = "";
      alert("Imported " + rows.length + " enrolments.");
    }
  });
});

let chart1, chart2;

function aggregateTumorMarkers() {
  const arr = state.results["Tumor Markers"] || [];
  const byAnalyte = {};
  arr.forEach(r => {
    const k = r.analyte;
    byAnalyte[k] ||= [];
    byAnalyte[k].push(r.value);
  });
  const labels = Object.keys(byAnalyte);
  const means = labels.map(l => byAnalyte[l].reduce((a,b)=>a+b,0)/byAnalyte[l].length);
  return { labels, means };
}

function aggregateElectrophoresis() {
  const arr = state.results["Electrophoresis"] || [];
  const byFrac = {};
  arr.forEach(r => {
    const k = r.fraction;
    byFrac[k] ||= [];
    byFrac[k].push(r.value);
  });
  const labels = Object.keys(byFrac);
  const means = labels.map(l => byFrac[l].reduce((a,b)=>a+b,0)/byFrac[l].length);
  return { labels, means };
}

function renderResults(program) {
  const ctx1 = document.getElementById('chart1').getContext('2d');
  const ctx2 = document.getElementById('chart2').getContext('2d');

  if (chart1) chart1.destroy();
  if (chart2) chart2.destroy();

  let labels = [], means = [];
  if (program === "Tumor Markers") {
    ({labels, means} = aggregateTumorMarkers());
  } else {
    ({labels, means} = aggregateElectrophoresis());
  }

  chart1 = new Chart(ctx1, {
    type: 'bar',
    data: { labels, datasets: [{ label: program + " - Mean Values", data: means }] },
    options: { responsive: true, plugins: { legend: { display: true } }, scales:{ y: { beginAtZero: true } } }
  });

  chart2 = new Chart(ctx2, {
    type: 'line',
    data: { labels, datasets: [{ label: program + " - Trend (Demo)", data: means }] },
    options: { responsive: true, plugins: { legend: { display: true } }, scales:{ y: { beginAtZero: true } } }
  });

  $("#results-summary").textContent = JSON.stringify({ program, labels, means }, null, 2);
}

$("#results-program").addEventListener("change", (e) => renderResults(e.target.value));

$("#results-csv").addEventListener("change", (e) => {
  const file = e.target.files[0]; if (!file) return;
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (res) => {
      const rows = res.data;
      let tmCount = 0, elCount = 0;
      rows.forEach(r => {
        if (r.program === "Tumor Markers" || r.Program === "Tumor Markers") {
          state.results["Tumor Markers"].push({
            center: r.center || r.Center || "Center",
            analyte: r.analyte || r.Analyte || "AFP",
            value: Number(r.value || r.Value || 0),
            unit: r.unit || r.Unit || "",
            cycle: r.cycle || r.Cycle || "",
            year: Number(r.year || r.Year || new Date().getFullYear())
          }); tmCount++;
        } else {
          state.results["Electrophoresis"].push({
            center: r.center || r.Center || "Center",
            fraction: r.fraction || r.Fraction || "Albumin",
            value: Number(r.value || r.Value || 0),
            unit: r.unit || r.Unit || "%",
            cycle: r.cycle || r.Cycle || "",
            year: Number(r.year || r.Year || new Date().getFullYear())
          }); elCount++;
        }
      });
      saveData(state);
      renderResults($("#results-program").value);
      e.target.value = "";
      alert(`Imported ${tmCount} tumor-marker rows and ${elCount} electrophoresis rows.`);
    }
  });
});

function populateReportCenters() {
  const sel = $("#report-center");
  const uniq = [...new Set(state.enrolments.map(e => e.center))];
  sel.innerHTML = uniq.map(c => `<option>${c}</option>`).join("");
}
populateReportCenters();

$("#btn-generate-pdf").addEventListener("click", async () => {
  const { jsPDF } = window.jspdf;
  const center = $("#report-center").value;
  const program = $("#report-program").value;
  const enrol = state.enrolments.find(e => e.center === center && e.program === program);
  const results = (state.results[program] || []).filter(r => r.center === center);

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("EQAS Report", 14, 18);
  doc.setFontSize(11);
  doc.text(`Center: ${center}`, 14, 28);
  doc.text(`Program: ${program}`, 14, 34);
  doc.text(`Cycle/Year: ${(enrol && enrol.cycle) || "-"} / ${(enrol && enrol.year) || "-"}`, 14, 40);
  doc.text("Summary:", 14, 50);
  const summaryLines = JSON.stringify(results.slice(0,20), null, 2).split("\n");
  let y = 56;
  summaryLines.forEach(line => { doc.text(line.substring(0,95), 14, y); y += 6; if (y > 280) { doc.addPage(); y = 20; } });
  doc.save(`EQAS_${center.replace(/\s+/g,'_')}_${program.replace(/\s+/g,'_')}.pdf`);
});

$("#btn-mailto").addEventListener("click", () => {
  const center = $("#report-center").value;
  const program = $("#report-program").value;
  const enrol = state.enrolments.find(e => e.center === center && e.program === program);
  const mail = $("#report-email").value || (enrol && enrol.email) || "";
  const subject = encodeURIComponent(`EQAS ${program} Report - ${center}`);
  const body = encodeURIComponent(`Dear Team,\n\nPlease find attached the ${program} report for ${center}.\n\nRegards,\nEQAS Admin`);
  const href = `mailto:${mail}?subject=${subject}&body=${body}`;
  window.location.href = href;
});

$("#btn-export").addEventListener("click", () => {
  const data = JSON.stringify(state, null, 2);
  const blob = new Blob([data], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "eqas-admin-data.json";
  a.click();
});

$("#import-data").addEventListener("change", (e) => {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const obj = JSON.parse(ev.target.result);
      state = Object.assign(structuredClone(defaultData), obj);
      saveData(state);
      renderEnrolments(); renderResults($("#results-program").value); populateReportCenters();
      alert("Imported admin data.");
    } catch (err) {
      alert("Invalid JSON file.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

$all(".nav-btn").forEach(btn => btn.addEventListener("click", (e) => showView(e.currentTarget.getAttribute("data-view"))));

showView("enrolments");
renderEnrolments();
renderResults($("#results-program").value);
