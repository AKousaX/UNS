# أُنس — UNS

A private two-player Arabic game experience with local play and direct online invitations. The website is publicly accessible; online rooms are restricted by Firebase rules to two configured accounts.

## Games

Classic XO, Infinite XO, Gobblet XO, Connect Four, Love Words and Escape Together. Three light themes, Arabic RTL, partner presence, direct invitations, and installable PWA support.

## Development

Use Node.js 24.12 or newer within the Node 24 series and npm. From a clean checkout:

```sh
npm ci
npm test
npm run build
npm run preview -- --host
```

Use `npm run dev` for development. Local play works without Firebase. PWA installation and offline caching require a production build and a secure context (HTTPS or localhost).

## Online configuration

Copy `.env.example` to `.env.local` and populate the four Firebase web configuration variables. Enable Email/Password authentication, create the two intended accounts, and configure Firestore. Keep private UID-bearing rules and local configuration out of Git. The canonical `firestore.rules.template` contains placeholders; create a private `firestore.test.rules` by substituting the two actual UIDs, then run `npm run rules:prepare`. Review generated rules and deploy them separately only when intended. The rules preparation command does not deploy anything.

Sign in on both devices, select a game and send a direct invitation. The partner accepts the invitation. Presence reflects recent confirmed activity, not guaranteed availability. Online actions require a confirmed connection; local games remain available offline. The client-side game state assumes trusted players and is not server-side anti-cheat.

## Security tests

Install Firebase CLI and a compatible Java runtime locally. With the private test rules prepared as described above, run `npm run test:security`. This uses the demo-uns emulator project, not production.

## Deployment

GitHub Pages publishing source must be GitHub Actions. Configure the four `VITE_FIREBASE_*` repository variables listed in `.env.example`. The workflow runs tests and `npm run build:production`, which rejects missing or blank environment variables. For local production checks, export those variables into the shell; `.env.local` alone does not satisfy this guard. Only main may deploy. Confirm the authorized Firebase Auth domain and deployed Firestore rules separately. Never publish private account IDs or credentials.

Production URL: https://akousax.github.io/UNS/

## Notices and releases

See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and [CHANGELOG.md](CHANGELOG.md). The build copies upstream notices to `dist/licenses/`. Review the inventory before release.
