// Stands in for js/backend.js under dev/server.mjs: same functions, browser storage only.
// Passwords: "rep" and "admin". The rates are made up.
const SAMPLE = {
  levels: [0, 10, 20, 30, 40].map((addPct, i) => ({ level: i + 1, addPct })),
  crews: [
    { size: 2, sqftPerHour: 100, pricePerHour: 100 },
    { size: 3, sqftPerHour: 150, pricePerHour: 150 },
    { size: 4, sqftPerHour: 200, pricePerHour: 200 },
  ],
};
let notify = () => {};
export const isConfigured = true;
export function onRole(callback) {
  notify = () => callback(sessionStorage.getItem("role"));
  setTimeout(notify);
}
export async function signIn(role, password) {
  if (password !== role) throw new Error("That password isn't right. Try again.");
  sessionStorage.setItem("role", role);
  notify();
}
export async function signOut() { sessionStorage.removeItem("role"); }
export async function loadPricing() {
  const saved = localStorage.getItem("pricing");
  return saved ? JSON.parse(saved) : SAMPLE;
}
export async function savePricing(pricing) { localStorage.setItem("pricing", JSON.stringify(pricing)); }
