import { loadPricing, savePricing } from "./backend.js";
import { pricingProblems } from "./calc.js";
import { startSession } from "./session.js";

const $ = (id) => document.getElementById(id);
const form = $("pricing-form");
let dirty = false;

// First run: the usual rows, with the numbers left for the admin to fill in.
const EMPTY = {
  levels: [1, 2, 3, 4, 5].map((level) => ({ level })),
  crews: [2, 3, 4].map((size) => ({ size })),
};

startSession({ role: "admin", canEnter: (role) => role === "admin", onEnter: load });

async function load() {
  try {
    const saved = await loadPricing();
    const { levels, crews } = saved ?? EMPTY;
    $("levels").replaceChildren(...levels.map(levelRow));
    $("crews").replaceChildren(...crews.map(crewRow));
    renumber();
    form.hidden = false;
    setStatus(saved ? "" : "No rates saved yet. Fill in every field, then save.");
  } catch (error) {
    console.error(error);
    setStatus("Couldn't load the rates. Check your connection and reload the page.", "error");
  }
}

function cell(name, label, value, step) {
  const td = document.createElement("td");
  const input = Object.assign(document.createElement("input"), {
    type: "number", inputMode: "decimal", min: 0, step, value: value ?? "",
  });
  input.dataset.name = name;
  input.setAttribute("aria-label", label);
  td.append(input);
  return td;
}

function removeCell() {
  const td = document.createElement("td");
  const button = Object.assign(document.createElement("button"), {
    type: "button", className: "remove", textContent: "×", title: "Remove this row",
  });
  button.setAttribute("aria-label", "Remove this row");
  td.append(button);
  return td;
}

function levelRow({ addPct } = {}) {
  const tr = document.createElement("tr");
  const th = Object.assign(document.createElement("th"), { scope: "row" });
  tr.append(th, cell("addPct", "Added time, percent", addPct, "any"), removeCell());
  return tr;
}

function crewRow({ size, sqftPerHour, pricePerHour } = {}) {
  const tr = document.createElement("tr");
  tr.append(
    cell("size", "Number of movers", size, 1),
    cell("sqftPerHour", "Square feet per hour", sqftPerHour, "any"),
    cell("pricePerHour", "Price per hour, dollars", pricePerHour, "any"),
    removeCell(),
  );
  return tr;
}

/** Levels are always 1, 2, 3… in the order shown. */
function renumber() {
  [...$("levels").rows].forEach((row, i) => { row.cells[0].textContent = i + 1; });
}

function readForm() {
  const value = (row, name) => {
    const text = row.querySelector(`[data-name="${name}"]`).value;
    return text === "" ? NaN : Number(text);
  };
  return {
    levels: [...$("levels").rows].map((row, i) => ({ level: i + 1, addPct: value(row, "addPct") })),
    crews: [...$("crews").rows]
      .map((row) => ({
        size: value(row, "size"), sqftPerHour: value(row, "sqftPerHour"), pricePerHour: value(row, "pricePerHour"),
      }))
      .sort((a, b) => a.size - b.size),
  };
}

function setStatus(text, kind = "") {
  $("status").textContent = text;
  $("status").className = `status ${kind}`;
}

function changed() {
  dirty = true;
  setStatus("You have unsaved changes.");
}

form.addEventListener("input", changed);
form.addEventListener("click", (event) => {
  if (!event.target.matches(".remove")) return;
  event.target.closest("tr").remove();
  renumber();
  changed();
});
$("add-level").addEventListener("click", () => {
  $("levels").append(levelRow());
  renumber();
  changed();
  $("levels").lastElementChild.querySelector("input").focus();
});
$("add-crew").addEventListener("click", () => {
  $("crews").append(crewRow());
  changed();
  $("crews").lastElementChild.querySelector("input").focus();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const pricing = readForm();
  const problems = pricingProblems(pricing);
  if (problems.length) {
    setStatus(problems.join("\n"), "error");
    return;
  }
  $("save").disabled = true;
  setStatus("Saving…");
  dirty = false; // typing while the save runs marks the form unsaved again
  try {
    await savePricing(pricing);
    if (!dirty) setStatus("Saved. Representatives now get these rates.", "ok");
  } catch (error) {
    console.error(error);
    dirty = true;
    setStatus("Not saved. Check your connection and try again.", "error");
  } finally {
    $("save").disabled = false;
  }
});

window.addEventListener("beforeunload", (event) => {
  if (dirty) event.preventDefault();
});
