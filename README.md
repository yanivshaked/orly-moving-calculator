# Orly Moving quote calculator

A web page that helps representatives quote a move. They enter the square feet, the loading and
unloading difficulty and the distance in hours, then compare crew sizes by time and price.

- `index.html`: the calculator, opened with the representative password (the admin password works too)
- `admin.html`: the rates, opened with the admin password only

GitHub Pages serves the pages. Firebase (free Spark plan) handles the two logins and stores the rates.
**This repository is public, so never put real rates or passwords in it.**

## How a quote is worked out

    base       = square feet / crew's square feet per hour
    loading    = base * (1 + loading level's added time)
    unloading  = base * (1 + unloading level's added time)
    time       = loading + unloading + distance, rounded to the nearest quarter hour
    price      = time * crew's price per hour

## Firebase setup (once)

Menu names in the Firebase console change now and then, so a label may differ slightly.

1. **Project.** At <https://console.firebase.google.com>, create a project. No payment method is needed.
   Google Analytics isn't used, so you can turn it off.
2. **Web app.** On the project overview, click the Web icon (`</>`), give it a nickname and click
   **Register app**. Copy the `firebaseConfig` values into `js/config.js`. Skip Firebase Hosting.
3. **Logins.** Open **Security > Authentication**. On **Sign-in method**, enable **Email/password** and save.
   On **Users**, add the two addresses listed in `js/config.js`, each with its own long password.
4. **Sign-ups off.** In **Authentication > Settings > User actions**, turn off account creation.
5. **Database.** Open **Databases & Storage > Firestore** and click **Create database**. Keep the default
   database name, choose Standard edition if asked, a US location, and **Production mode**.
6. **Rules.** On Firestore's **Rules** tab, replace everything with the contents of `firestore.rules`, then
   click **Publish**.
7. **Rates.** Open `admin.html`, sign in as admin, fill in both tables and save.

To use other addresses, change them in `js/config.js`, `firestore.rules` and Firebase, all in lower case.
Use mailboxes you can open: the Firebase console changes a password by emailing a reset link. After you
change a shared password, give the new one to everyone who uses it.

## Working on it

    node dev/server.mjs            # preview on http://localhost:8123 with made-up rates, no Firebase
    node dev/server.mjs --live     # preview on http://localhost:8124 with the real Firebase project
    node --test dev/calc.test.mjs  # check the calculation
