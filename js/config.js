// Firebase connection. Paste the values from:
// Firebase console > Project settings > General > Your apps > SDK setup and configuration.
// These values identify the project and are safe to publish; the passwords and
// firestore.rules are what protect the rates. Never put passwords in this file.
export const firebaseConfig = {
  apiKey: "AIzaSyDBms9KrOlprp0dsUBQ80QVfkHt9f2UcnE",
  authDomain: "orly-moving.firebaseapp.com",
  projectId: "orly-moving",
  appId: "1:217499973902:web:a82146312df876311f7f5f",
};

// The two shared logins, in lower case. They must match the users created in
// Firebase Authentication and the addresses in firestore.rules.
export const accounts = {
  rep: "rep@orlymoving.com",
  admin: "admin@orlymoving.com",
};
