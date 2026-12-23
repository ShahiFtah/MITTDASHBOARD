<div align="center">

# Mitt Dashboard

**Spotify, vær, gjøremål og fokustimer i ett lite vindu på Windows.**

[![Siste versjon](https://img.shields.io/github/v/release/ShahiFtah/MITTDASHBOARD?label=versjon&color=F2B45E)](https://github.com/ShahiFtah/MITTDASHBOARD/releases/latest)
![Windows 10 og 11](https://img.shields.io/badge/Windows-10%20%7C%2011-2D6BCB)
![Electron 41](https://img.shields.io/badge/Electron-41-47848F)

### [Last ned for Windows](https://github.com/ShahiFtah/MITTDASHBOARD/releases/latest)

<img src="docs/skjermbilde.png" alt="Mitt Dashboard i mørkt tema, med klokke, søkefelt, snarveier og værvarsel" width="380">&nbsp;&nbsp;<img src="docs/skjermbilde-lyst.png" alt="Mitt Dashboard i lyst tema" width="380">

</div>

> **In English:** A small always-on-top desktop dashboard for Windows, built with Electron. It brings Spotify controls, a 7-day forecast, to-dos, habits, notes and a focus timer into one window. Spotify login uses OAuth with PKCE, the UI runs sandboxed, and the app updates itself from GitHub Releases. The interface is in Norwegian.

Jeg laget appen for å slippe å hoppe mellom faner og programmer for små ting: bytte sang, sjekke været, krysse av en oppgave. Vinduet ligger øverst på skjermen, og `Ctrl` + `Shift` + `D` viser eller skjuler det uansett hvilket program du er i.

## Dette kan den

### Musikken setter fargen

Styr Spotify uten å bytte vindu: spill av, spol, juster volumet og start spillelistene dine. Aksentfargen glir over til hovedfargen i albumomslaget. I lyst tema gjøres den mørkere, så teksten fortsatt er lett å lese.

<img src="docs/albumfarge.png" alt="Spotify-delen med to ulike album, i mørkt og lyst tema. Knapper og glød følger fargen i omslaget." width="100%">

### Dagen på ett sted

Gjøremål med prioritet og frist, vaner med ukesoversikt og rekker, og en fokustimer som sier fra når det er pause.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/hverdag.png">
  <img src="docs/hverdag-lyst.png" alt="Gjøremål, vaner og fokustimer side om side" width="100%">
</picture>

### Og resten

| Seksjon | Hva du får |
|---|---|
| **Vær** | Været nå og sju dager fram, med nedbør, vind, UV og soloppgang. Data fra [Open-Meteo](https://open-meteo.com/). |
| **Snarveier** | Discord, Chrome, Spotify, YouTube og Google, pluss dine egne nettsider og programmer. |
| **Søk** | Google, DuckDuckGo eller YouTube rett fra vinduet. |
| **Notater** | Et fritt felt som lagres mens du skriver. |
| **Nedtellinger** | Tell ned til datoer som betyr noe for deg. |
| **Utklippstavle** | Tekst du limer inn ofte. Ett trykk kopierer. |

Alle seksjoner kan foldes sammen eller skjules. Du velger mellom mørkt og lyst tema, eller lar appen følge Windows, og det er seks aksentfarger å velge mellom.

## Kom i gang

1. Last ned `Mitt-Dashboard-Setup-….exe` fra [siste versjon](https://github.com/ShahiFtah/MITTDASHBOARD/releases/latest).
2. Kjør filen. Appen er ikke signert, så Windows kan vise en advarsel. Velg **Mer info** og så **Kjør likevel** hvis du stoler på den.
3. Søk opp stedet ditt under **Vær**, og klikk **Logg inn** under **Spotify** hvis du vil styre musikken.

Nye versjoner lastes ned i bakgrunnen og installeres når du lukker appen.

> **Spotify:** Avspillingskontroll krever Spotify Premium og en aktiv enhet, for eksempel Spotify-appen på PC-en. Alt annet virker uten innlogging.

### Hurtigtaster

| Tast | Handling |
|---|---|
| `Ctrl` + `Shift` + `D` | Vis eller skjul dashboardet |
| `Enter` | Søk, eller legg til det du har skrevet |
| `Esc` | Lukk innstillinger og dialoger |

## Slik er den bygget

```mermaid
flowchart LR
    UI["<b>index.html</b><br/>Grensesnitt i sandbox"]
    PRE["<b>preload.js</b><br/>Hviteliste over kanaler"]
    MAIN["<b>main.js</b><br/>Hovedprosess"]
    UI <--> PRE <-->|IPC| MAIN
    MAIN --> S["Spotify Web API"]
    MAIN --> W["Open-Meteo"]
    MAIN --> G["GitHub Releases"]
    MAIN --> D[("Lokal lagring")]
```

Grensesnittet er ren HTML, CSS og JavaScript, uten rammeverk og uten byggesteg.

**Valg jeg vil trekke fram:**

- **Ingen hemmelig nøkkel i appen.** Alle som installerer en skrivebordsapp, får også koden. Spotify-innloggingen bruker derfor PKCE: en ny engangskode for hver innlogging i stedet for en Client Secret. `state` kontrolleres når innloggingen kommer tilbake.
- **Grensesnittet får bare det det trenger.** Det kjører med `sandbox` og `contextIsolation`, uten tilgang til Node. Det når hovedprosessen bare gjennom kanalene som er godkjent i `preload.js`.
- **Dataene blir på maskinen.** Oppgaver, notater, vaner og innlogging lagres lokalt. Appen har ingen egen server.
- **Tilgjengelighet.** Appen respekterer «reduser bevegelse» i Windows, og hver aksentfarge har en egen variant for lyst tema.

| Teknologi | Brukes til |
|---|---|
| [Electron](https://www.electronjs.org/) | Selve skrivebordsappen |
| [electron-store](https://github.com/sindresorhus/electron-store) | Lokal lagring |
| [electron-builder](https://www.electron.build/) og [electron-updater](https://www.electron.build/auto-update) | Installer og automatiske oppdateringer |
| [Express](https://expressjs.com/) | Tar imot Spotify-innloggingen på `127.0.0.1:8888` |
| [GitHub Actions](.github/workflows/release.yml) | Bygger og publiserer nye versjoner |

## For utviklere

Du trenger [Node.js](https://nodejs.org/) 22 og Windows 10 eller 11.

```bash
git clone https://github.com/ShahiFtah/MITTDASHBOARD.git
cd MITTDASHBOARD
npm install
npm start
```

`npm run build` lager en installer i `dist/`.

<details>
<summary><b>Bruke din egen Spotify-app</b></summary>

<br>

1. Lag en app på [developer.spotify.com](https://developer.spotify.com/dashboard).
2. Legg til `http://127.0.0.1:8888/callback` som Redirect URI.
3. Bytt ut `SPOTIFY_CLIENT_ID` i `main.js`. Du trenger ingen Client Secret.

</details>

<details>
<summary><b>Publisere en ny versjon</b></summary>

<br>

1. Øk `version` i `package.json` og beskriv endringene i `CHANGELOG.md`.
2. Gå til **Actions → Bygg og publiser → Run workflow** og velg **ja** for å publisere.

Velger du **nei**, bygges bare en test-installer som du kan laste ned fra jobben.

</details>

<details>
<summary><b>Filene i prosjektet</b></summary>

<br>

```
MITTDASHBOARD/
├── main.js           Vindu, Spotify, vær, lagring og oppdateringer
├── preload.js        Broen mellom grensesnittet og main.js
├── src/
│   ├── index.html    Hele grensesnittet
│   └── fonts/        Schibsted Grotesk
├── docs/             Skjermbilder
└── .github/          Bygger og publiserer installeren
```

</details>

Alle endringer står i [endringsloggen](CHANGELOG.md).

---

<div align="center">

Laget av [Shahi Ftah](https://shahiftah.me)

</div>
