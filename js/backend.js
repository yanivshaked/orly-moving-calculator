// Sign-in and storage, backed by Firebase.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut as firebaseSignOut,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-lite.js";
import { firebaseConfig, accounts } from "./config.js";

export const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const app = isConfigured ? initializeApp(firebaseConfig) : null;
const auth = app && getAuth(app);
const pricingDoc = app && doc(getFirestore(app), "config", "pricing");

/** Calls back with "admin", "rep" or null, now and whenever it changes. */
export function onRole(callback) {
  onAuthStateChanged(auth, (user) => {
    const role = Object.keys(accounts).find((r) => accounts[r] === user?.email);
    callback(role ?? null);
  });
}

export async function signIn(role, password) {
  try {
    await signInWithEmailAndPassword(auth, accounts[role], password);
  } catch (error) {
    throw new Error(signInMessage(error.code));
  }
}

export const signOut = () => firebaseSignOut(auth);

/** The saved pricing, or null if the admin has not saved any yet. */
export async function loadPricing() {
  const snapshot = await getDoc(pricingDoc);
  if (!snapshot.exists()) return null;
  const { levels, crews } = snapshot.data();
  return { levels, crews };
}

export function savePricing({ levels, crews }) {
  return setDoc(pricingDoc, { levels, crews, updatedAt: serverTimestamp() });
}

function signInMessage(code) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "That password isn't right. Try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a few minutes, then try again.";
    case "auth/network-request-failed":
      return "No connection. Check your internet and try again.";
    default:
      return `Sign-in failed (${code ?? "unknown error"}).`;
  }
}
