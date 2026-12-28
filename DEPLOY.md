# Put LifeOS online for free

You need three free accounts: GitHub, Neon (database) and Render (hosting).

1. **Get the code into GitHub.** Merge or keep the branch with these changes. Check that the "Build and test"
   run on the Actions tab is green.
2. **Create the database.** In Neon, create a project in the Singapore region. Open "Connect" and note the
   host, database name, user and password. Use the direct host, not the pooled one.
3. **Create the app.** In Render, choose New > Blueprint and pick your repository and branch. Enter the four
   database values when asked. Type them into Render only; never put them in a file in the repository.
4. **Create your account** on the address Render gives you.
5. **Close sign-ups.** In Render > Environment, set `ALLOW_REGISTRATION` to `false`.
6. **Install it.**
   - Android (Chrome): menu > Add to Home screen > Install.
   - iPhone (Safari): Share > Add to Home Screen.
   - Laptop (Chrome or Edge): the install icon in the address bar.

## What free hosting means

- The app sleeps after 15 minutes without use. The next visit takes about a minute to wake it.
- The database keeps your data while the app sleeps. The free allowance is 1 GB.
- Back up now and then with Settings > Export.
- It needs an internet connection. There is no offline entry.

## Time zone

Dates follow `TZ` (default `Asia/Kolkata`). Change it in Render if you live elsewhere.

## Running it on your computer

`cd backend && mvn spring-boot:run` uses a temporary in-memory database: data is lost on restart.
`cd frontend && npm install && npm run dev` then opens the web app.

With Docker Compose you now have to set `JWT_SECRET` first, to a long random string.
