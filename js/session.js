// The sign-in screen shared by both pages.
import { isConfigured, onRole, signIn, signOut } from "./backend.js";

const $ = (id) => document.getElementById(id);

/**
 * @param {"rep"|"admin"} role which password this page's sign-in form asks for
 * @param {(role:string)=>boolean} canEnter which signed-in roles may use this page
 * @param {(role:string)=>void} onEnter called when an allowed user is signed in
 */
export function startSession({ role, canEnter, onEnter }) {
  const show = (name) => {
    for (const id of ["loading-view", "login-view", "main-view"]) $(id).hidden = id !== name;
    $("sign-out").hidden = name !== "main-view";
  };

  if (!isConfigured) {
    $("loading-view").textContent = "Setup isn't finished: add the Firebase values to js/config.js (see README).";
    return;
  }

  onRole((current) => {
    if (current && canEnter(current)) {
      show("main-view");
      onEnter(current);
    } else {
      show("login-view");
      $("password").focus();
    }
  });

  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = $("login-button");
    $("login-error").textContent = "";
    if (!$("password").value) {
      $("login-error").textContent = "Enter the password.";
      return;
    }
    button.disabled = true;
    try {
      await signIn(role, $("password").value);
      $("password").value = "";
    } catch (error) {
      $("login-error").textContent = error.message;
      $("password").select();
    } finally {
      button.disabled = false;
    }
  });

  $("sign-out").addEventListener("click", async () => {
    await signOut();
    location.reload(); // drop rates and customer details from the page
  });
}
