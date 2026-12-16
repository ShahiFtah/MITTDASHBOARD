# 🖥️ Mitt Dashboard

**Et personlig skrivebords-dashboard for Windows, bygget med Electron.** Et lite, mørkt vindu som ligger øverst på skjermen og samler det du bruker hele dagen: Spotify, vær, gjøremål, vaner, notater, fokustimer og snarveier til favorittprogrammene dine.

![Versjon](https://img.shields.io/badge/versjon-1.0.8-22d3ee)
![Plattform](https://img.shields.io/badge/plattform-Windows-0078d4)
![Electron](https://img.shields.io/badge/Electron-41-47848f)

<p align="center"><img src="docs/skjermbilde.png" alt="Mitt Dashboard i mørkt tema" width="380">&nbsp;&nbsp;<img src="docs/skjermbilde-lyst.png" alt="Mitt Dashboard i lyst tema" width="380"></p>

---

## Innhold

- [Funksjoner](#-funksjoner)
- [Kom i gang](#-kom-i-gang)
- [Bygg og publiser](#-bygg-og-publiser)
- [Spotify-oppsett](#-spotify-oppsett)
- [Hurtigtaster](#️-hurtigtaster)
- [Prosjektstruktur](#️-prosjektstruktur)
- [Slik henger det sammen](#-slik-henger-det-sammen)
- [Teknologi](#️-teknologi)

---

## ✨ Funksjoner

Dashboardet er delt i seksjoner som kan slås av og på og foldes sammen:

| Seksjon | Hva den gjør |
|---|---|
| **Snarveier** | Åpner Discord, Chrome, Spotify, YouTube og Google med ett klikk. Du kan også legge til egne snarveier til nettsider eller programmer. |
| **Vær** | Viser nåværende vær og 7-dagersvarsel for valgfritt sted, med temperatur, nedbør, vind, UV og soloppgang/-nedgang. Bruker [Open-Meteo](https://open-meteo.com/), som er gratis og ikke krever API-nøkkel. |
| **Gjøremål** | Enkel huskeliste som lagres lokalt. |
| **Vaner** | Spor daglige vaner, for eksempel «Trening» eller «Les 20 min». |
| **Nedtellinger** | Tell ned til datoer som betyr noe for deg. |
| **Notater** | Et fritt notatfelt som lagres automatisk. |
| **Fokustimer** | Pomodoro-timer med valgfri lyd når økta er ferdig. |
| **Utklippstavle** | Lagre tekstbiter du trenger ofte. |
| **Spotify** | Se hva som spilles, styr avspilling (play/pause, forrige/neste, volum, spoling, shuffle og repeat) og start spillelistene dine. |

**I tillegg:**
- 🌗 Mørkt, lyst eller automatisk tema som følger Windows
- 🔎 Søkefelt for Google, DuckDuckGo eller YouTube
- 🕐 Klokke og dato i tittelbjelken (12- eller 24-timers)
- 📊 Systeminfo med CPU- og minnebruk
- 🔔 Varsler fra Windows
- 🔄 **Automatiske oppdateringer** – appen sjekker GitHub Releases ved oppstart, laster ned i bakgrunnen og installerer når du lukker den
- 💾 Husker vindusposisjon og innstillinger mellom hver gang

---

## 🚀 Kom i gang

### Krav

- [Node.js](https://nodejs.org/) 18 eller nyere (med `npm`)
- Windows 10/11. Appen kan startes på macOS og Linux, men snarveiene til Discord og Chrome bruker Windows-stier.

### Installer og kjør

```bash
git clone https://github.com/ShahiFtah/MITTDASHBOARD.git
cd MITTDASHBOARD
npm install
npm start
```

Electron er en utviklingsavhengighet, så du trenger ikke installere den globalt.

---

## 📦 Bygg og publiser

| Kommando | Hva den gjør |
|---|---|
| `npm start` | Starter appen i utviklingsmodus |
| `npm run build` | Lager en Windows-installer (`.exe`, NSIS) i `dist/` |
| `npm run release` | Øker versjonsnummeret, oppdaterer `CHANGELOG.md`, pusher tag og publiserer en ny release på GitHub |

`npm run release` bruker [standard-version](https://github.com/conventional-changelog/standard-version) og [electron-builder](https://www.electron.build/). For å publisere må miljøvariabelen `GH_TOKEN` være satt til et GitHub-token med tilgang til repoet. Når en ny release er ute, oppdaterer alle installerte kopier seg selv neste gang de startes.

---

## 🎵 Spotify-oppsett

Spotify-integrasjonen bruker OAuth 2.0 med en liten lokal server på `http://127.0.0.1:8888/callback`.

1. Åpne Spotify-seksjonen og klikk **Logg inn**.
2. Nettleseren åpner Spotify. Logg inn og godkjenn.
3. Du ser «Spotify tilkoblet!», og dashboardet begynner å vise hva som spilles.

Innloggingen bruker **PKCE**: appen lager en ny engangskode for hver innlogging, så den trenger ingen hemmelig nøkkel (Client Secret). Tokens lagres kryptert på maskinen din og fornyes automatisk. Avspillingskontroll krever **Spotify Premium** og en aktiv enhet (for eksempel Spotify-appen på PC-en).

> **Bruker du din egen Spotify-app?** Lag en app på [developer.spotify.com](https://developer.spotify.com/dashboard), legg til `http://127.0.0.1:8888/callback` som Redirect URI og bytt ut `SPOTIFY_CLIENT_ID` i `main.js`.

---

## ⌨️ Hurtigtaster

| Tast | Handling |
|---|---|
| `Ctrl` + `Shift` + `D` | Vis eller skjul dashboardet, uansett hvilket program du er i |
| `Enter` i søkefeltet | Søk |
| `Enter` i gjøremål, vaner eller utklippstavle | Legg til |

---

## 🗂️ Prosjektstruktur

```
MITTDASHBOARD/
├── main.js          # Electron main-prosess: vindu, IPC, Spotify-auth, vær, systeminfo, auto-oppdatering
├── preload.js       # Sikker bro mellom UI og main-prosess (hviteliste over IPC-kanaler)
├── src/
│   ├── index.html   # Hele brukergrensesnittet: HTML, CSS og JavaScript i én fil
│   └── *.png        # Ikoner til snarveiene
├── icon.ico         # App-ikon
├── CHANGELOG.md     # Generert av standard-version
└── package.json     # Skript og byggoppsett for electron-builder
```

---

## 🧩 Slik henger det sammen

```
┌──────────────────────┐   window.api.*    ┌──────────────────────┐
│  src/index.html (UI) │ ───────────────▶  │      preload.js      │
│   sandbox, ingen     │                   │  hviteliste over     │
│   Node-tilgang       │ ◀───────────────  │  tillatte kanaler    │
└──────────────────────┘                   └──────────┬───────────┘
                                                      │ IPC
                                           ┌──────────▼───────────┐
                                           │       main.js        │
                                           │  electron-store      │──▶ lokal lagring
                                           │  Spotify Web API     │──▶ api.spotify.com
                                           │  Open-Meteo          │──▶ api.open-meteo.com
                                           │  electron-updater    │──▶ GitHub Releases
                                           └──────────────────────┘
```

Brukergrensesnittet kjører med `contextIsolation`, `sandbox` og uten `nodeIntegration`. Det kan bare snakke med main-prosessen gjennom kanalene som er godkjent i `preload.js`.

---

## 🛠️ Teknologi

| Teknologi | Brukes til |
|---|---|
| [Electron](https://www.electronjs.org/) | Skrivebordsappen |
| [electron-store](https://github.com/sindresorhus/electron-store) | Lokal, kryptert lagring av innstillinger, tokens og data |
| [electron-updater](https://www.electron.build/auto-update) | Automatiske oppdateringer fra GitHub Releases |
| [electron-builder](https://www.electron.build/) | Pakking til Windows-installer |
| [Express](https://expressjs.com/) | Lokal OAuth-callback for Spotify |
| [node-fetch](https://github.com/node-fetch/node-fetch) | HTTP-kall mot Spotify og Open-Meteo |
| [standard-version](https://github.com/conventional-changelog/standard-version) | Versjonering og changelog |

---

Laget av [Shahi Ftah](https://shahiftah.me).
