<div align="center">

<img src="docs/logo.svg" alt="" width="96">

# Nowdot

**Spotify, vær, gjøremål og fokustimer i ett lite vindu på Windows.**

[![Siste versjon](https://img.shields.io/github/v/release/ShahiFtah/MITTDASHBOARD?label=versjon&color=FF4B3E)](https://github.com/ShahiFtah/MITTDASHBOARD/releases/latest)
![Windows 10 og 11](https://img.shields.io/badge/Windows-10%20%7C%2011-2D6BCB)
![Electron 41](https://img.shields.io/badge/Electron-41-47848F)

### [Last ned for Windows](https://github.com/ShahiFtah/MITTDASHBOARD/releases/latest)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/skjermbilde.webp">
  <img src="docs/skjermbilde-lyst.webp" alt="Nowdot med været time for time, forsiden med klokke og oppgaver, og fokustimeren" width="100%">
</picture>

</div>

> **In English:** A small always-on-top desktop dashboard for Windows, built with Electron. It brings Spotify controls, a 7-day forecast, to-dos, habits, notes and a focus timer into one window. Spotify login uses OAuth with PKCE, the UI runs sandboxed, and the app updates itself from GitHub Releases. The interface is in Norwegian.

Jeg laget appen for å slippe å hoppe mellom faner og programmer for små ting: bytte sang, sjekke været, krysse av en oppgave. Vinduet ligger øverst på skjermen, og `Ctrl` + `Shift` + `D` viser eller skjuler det uansett hvilket program du er i.

Navnet kommer av den røde prikken i fokustimeren, som viser minuttet du er i: *now* og *dot*. Fram til versjon 1.1.1 het appen Mitt Dashboard.

## Dette kan den

Forsiden viser det du trenger akkurat nå: klokka, de tre neste oppgavene, hvor mye som er igjen av dagen og sangen som spilles. Resten ligger i fanene nederst, og prikkene følger med når du bytter.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/prikkene.webp">
    <img src="docs/prikkene-lyst.webp" alt="Animasjon: prikkene flyr fra dagen til været, vanene og fokustimeren når du bytter fane" width="580">
  </picture>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/faner.png">
  <img src="docs/faner-lyst.png" alt="Fanene for fokus, vær og vaner, og musikkspilleren" width="100%">
</picture>

Trenger du mindre, trykker du på pillen øverst i vinduet. Da blir hele appen til **miniprikken**, som viser klokka eller minuttene som er igjen av økta. Dra den dit du vil, og trykk på den for å åpne appen igjen.

<img src="docs/miniprikk.png" alt="Miniprikken: klokka, fokus, pause, og med knapper når musa er over" width="100%">

| Del | Hva du får |
|---|---|
| **Miniprikken** | Appen som en liten pille på skjermen. Hold musa over for å starte eller pause fokus og bytte sang. |
| **Dagen** | Hver prikk er en halvtime, og den fargede er nå. Du velger selv når dagen starter og slutter. |
| **Ett felt** | Skriv «ring mamma i morgen !» og trykk `Enter`, så får oppgaven frist og prioritet. Eller søk med Google, DuckDuckGo eller YouTube. |
| **Gjøremål** | Prioritet, frist og filtre. Forsiden viser de tre som haster mest. |
| **Fokus** | Dra rundt ringen for å velge lengde. Hver prikk er ett minutt, og den fargede er minuttet du er i. Appen sier fra når det er pause. |
| **Vær** | Været nå, time for time og sju dager fram, med nedbør, vind, UV og soloppgang. Data fra [Open-Meteo](https://open-meteo.com/). |
| **Vaner** | Ukesoversikt, rekker og de siste tolv ukene. |
| **Musikk** | Styr Spotify fra alle faner: spill av, spol, juster volumet og start spillelistene dine. |
| **Mer** | Snarveier til nettsider og programmer, nedtellinger, notater og en utklippstavle for tekst du limer inn ofte. |

Du velger mellom mørkt og lyst tema, eller lar appen følge Windows. Det er seks aksentfarger, og fargen kan også følge albumomslaget. Deler du ikke bruker, kan skjules.

## Kom i gang

1. Last ned `Nowdot-Setup-….exe` fra [siste versjon](https://github.com/ShahiFtah/MITTDASHBOARD/releases/latest).
2. Kjør filen. Appen er ikke signert, så Windows kan vise en advarsel. Velg **Mer info** og så **Kjør likevel** hvis du stoler på den.
3. Søk opp stedet ditt under **Vær**, og trykk **Koble til Spotify** nederst hvis du vil styre musikken.

Nye versjoner lastes ned i bakgrunnen og installeres når du lukker appen.

> **Spotify:** Avspillingskontroll krever Spotify Premium og en aktiv enhet, for eksempel Spotify-appen på PC-en. Alt annet virker uten innlogging.

### Hurtigtaster

| Tast | Handling |
|---|---|
| `Ctrl` + `Shift` + `D` | Vis eller skjul appen eller miniprikken |
| `Ctrl` + `K` | Gå til feltet på forsiden |
| `Ctrl` + `1` til `5` | Bytt fane |
| `Enter` | Legg til det du har skrevet. Trykk pil ned først for å søke på nettet |
| `Esc` | Lukk innstillinger og dialoger |

## Slik er den bygget

```mermaid
flowchart LR
    UI["<b>index.html</b><br/>Grensesnitt i sandbox"]
    PRE["<b>preload.js</b><br/>Hviteliste over kanaler"]
    MAIN["<b>main.js</b><br/>Hovedprosess"]
    UI <--> PRE <-->|IPC| MAIN
    MAIN <--> MINI["<b>mini.html</b><br/>Miniprikken, eget vindu"]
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
├── preload-mini.js   Broen til miniprikken
├── src/
│   ├── index.html    Hele grensesnittet
│   ├── mini.html     Miniprikken
│   └── fonts/        Figtree
├── docs/             Skjermbilder
└── .github/          Bygger og publiserer installeren
```

</details>

Alle endringer står i [endringsloggen](CHANGELOG.md).

---

<div align="center">

Laget av [Shahi Ftah](https://shahiftah.me)

</div>
