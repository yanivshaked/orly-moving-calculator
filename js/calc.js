// The quote calculation. No page or network code here, so it can be tested alone.

/**
 * @param {{area:number, loading:number, unloading:number, distance:number}} job
 *   loading / unloading are difficulty levels; distance is in hours.
 * @param {{sqftPerHour:number, pricePerHour:number}} crew
 * @param {{level:number, addPct:number}[]} levels
 */
export function quote(job, crew, levels) {
  const addPct = (level) => {
    const row = levels.find((l) => l.level === level);
    if (!row) throw new Error(`No difficulty level ${level}`);
    return row.addPct;
  };
  const baseHours = job.area / crew.sqftPerHour;
  const loadingHours = baseHours * (1 + addPct(job.loading) / 100);
  const unloadingHours = baseHours * (1 + addPct(job.unloading) / 100);
  const hours = roundToQuarter(loadingHours + unloadingHours + job.distance);
  return { loadingHours, unloadingHours, hours, price: hours * crew.pricePerHour };
}

/** Nearest quarter hour, halves up. toPrecision removes binary noise, as spreadsheets do. */
export function roundToQuarter(hours) {
  return Math.round(Number((hours * 4).toPrecision(15))) / 4;
}

/** Returns a list of problems; an empty list means the pricing can be saved and used. */
export function pricingProblems(pricing) {
  const problems = [];
  const { levels = [], crews = [] } = pricing ?? {};
  if (!levels.length) problems.push("Add at least one difficulty level.");
  if (!crews.length) problems.push("Add at least one crew size.");
  for (const l of levels) {
    if (!Number.isFinite(l.addPct) || l.addPct < 0) {
      problems.push(`Level ${l.level}: enter the added time as 0 or more.`);
    }
  }
  const seen = new Set();
  crews.forEach((c, i) => {
    const name = Number.isInteger(c.size) && c.size > 0 ? `Crew of ${c.size}` : `Crew row ${i + 1}`;
    if (!Number.isInteger(c.size) || c.size < 1) problems.push(`${name}: enter a whole number of movers.`);
    else if (seen.has(c.size)) problems.push(`${name} is listed twice.`);
    seen.add(c.size);
    if (!(Number.isFinite(c.sqftPerHour) && c.sqftPerHour > 0)) problems.push(`${name}: enter square feet per hour above 0.`);
    if (!(Number.isFinite(c.pricePerHour) && c.pricePerHour > 0)) problems.push(`${name}: enter a price per hour above 0.`);
  });
  return problems;
}

export function formatMoney(amount) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  });
}

export function formatHours(hours) {
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
