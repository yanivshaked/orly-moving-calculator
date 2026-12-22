import { loadPricing } from "./backend.js";
import { formatHours, formatMoney, pricingProblems, quote } from "./calc.js";
import { startSession } from "./session.js";

const $ = (id) => document.getElementById(id);
const form = $("job-form");
let pricing = null;
let crewSize = null;

startSession({ role: "rep", canEnter: () => true, onEnter: enter });

async function enter(role) {
  $("admin-link").hidden = role !== "admin";
  await refreshPricing();
}

async function refreshPricing() {
  try {
    const latest = await loadPricing();
    if (!latest || pricingProblems(latest).length) {
      showNotice("The rates haven't been set up yet. Ask the admin to fill them in on the admin page.");
      return;
    }
    if (JSON.stringify(latest) === JSON.stringify(pricing)) return;
    pricing = latest;
  } catch (error) {
    console.error(error);
    // Rates already on screen stay usable if only a refresh failed.
    if (!pricing) showNotice("Couldn't load the rates. Check your connection and reload the page.");
    return;
  }
  $("notice").hidden = true;
  $("calculator").hidden = false;
  drawLevels("loading");
  drawLevels("unloading");
  drawCrews();
  update();
}

// Pick up rate changes when a rep comes back to a page left open.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && pricing) refreshPricing();
});

function showNotice(text) {
  $("notice").textContent = text;
  $("notice").hidden = false;
  $("calculator").hidden = true;
}

function radio(name, value, checked) {
  const label = document.createElement("label");
  const input = Object.assign(document.createElement("input"), { type: "radio", name, value, checked });
  const face = document.createElement("span");
  label.append(input, face);
  return { label, face };
}

function drawLevels(name) {
  const selected = Number(form.elements[name]?.value);
  $(`${name}-options`).replaceChildren(...pricing.levels.map(({ level }) => {
    const { label, face } = radio(name, level, level === selected);
    face.textContent = level;
    return label;
  }));
}

function drawCrews() {
  if (!pricing.crews.some((c) => c.size === crewSize)) crewSize = pricing.crews[0].size;
  $("crew-options").replaceChildren(...pricing.crews.map((crew) => {
    const { label, face } = radio("crew", crew.size, crew.size === crewSize);
    const size = document.createElement("strong");
    size.textContent = crew.size === 1 ? "1 mover" : `${crew.size} movers`;
    const summary = document.createElement("small");
    summary.dataset.crew = crew.size;
    face.append(size, summary);
    return label;
  }));
}

/** The job as typed, or null while something is missing or invalid. */
function readJob() {
  const number = (name) => {
    const field = form.elements[name];
    return field.value === "" || !field.validity.valid ? NaN : Number(field.value);
  };
  const level = (name) => Number(form.elements[name].value) || NaN;
  const job = {
    area: number("area"), loading: level("loading"), unloading: level("unloading"), distance: number("distance"),
  };
  const missing = [];
  if (!(job.area > 0)) missing.push("square feet");
  if (!job.loading) missing.push("loading difficulty");
  if (!job.unloading) missing.push("unloading difficulty");
  if (!(job.distance >= 0)) missing.push("distance");
  return { job, missing };
}

function update() {
  const { job, missing } = readJob();
  const ready = missing.length === 0;
  $("result").hidden = !ready;
  $("missing").hidden = ready;
  $("missing").textContent = `Still needed: ${missing.join(", ")}.`;

  for (const crew of pricing.crews) {
    const summary = document.querySelector(`[data-crew="${crew.size}"]`);
    if (!ready) { summary.textContent = ""; continue; }
    const result = quote(job, crew, pricing.levels);
    summary.textContent = `${formatHours(result.hours)} · ${formatMoney(result.price)}`;
    if (crew.size !== crewSize) continue;
    $("time").textContent = formatHours(result.hours);
    $("time-decimal").textContent = Number.isInteger(result.hours) ? "" : `${result.hours} hours`;
    $("price").textContent = formatMoney(result.price);
    $("rate").textContent = `${formatMoney(crew.pricePerHour)} per hour`;
    $("part-loading").textContent = formatHours(result.loadingHours);
    $("part-unloading").textContent = formatHours(result.unloadingHours);
    $("part-distance").textContent = formatHours(job.distance);
  }
}

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
$("crew-options").addEventListener("change", (event) => {
  crewSize = Number(event.target.value);
  update();
});
$("new-quote").addEventListener("click", () => {
  form.reset();
  for (const input of form.querySelectorAll("input[type=radio]")) input.checked = false;
  update();
  form.elements.area.focus();
});
