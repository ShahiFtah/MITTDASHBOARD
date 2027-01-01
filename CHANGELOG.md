# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [1.4.0](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.3.0...v1.4.0) (2027-01-01)

### Nytt

* **Prikkene følger med:** Når du bytter fane, flytter de samme prikkene seg fra dagen til været, vanene og fokusringen. Trykk på «I dag» på forsiden, så blir dagen til ringen og økta starter.
* **Drei for å velge lengde:** Dra rundt ringen i Fokus for å velge hvor lang økta skal være. Piltastene virker også.
* **Skriv fristen rett i feltet:** «Ring mamma i morgen !» blir en oppgave med frist i morgen og høy prioritet. Ukedager og datoer som 24.12 virker også.
* **Været time for time:** Se de neste 16 timene. Hold musa over en prikk for temperatur og nedbør. Trykk på stedsnavnet for å bytte sted.
* **Tolv uker med vaner:** Trykk på navnet på en vane for å se historikken.
* **Angre:** Sletter du en oppgave, en vane eller en nedtelling, kan du hente den tilbake.

### Endret

* Forsiden viser oppgavene som haster mest, i stedet for de nyeste.
* Fanen du er i, viser navnet sitt.
* Spilleren nederst viser hvor langt sangen har kommet, og du kan dra for å spole.

### Rettet

* Lengden på fokusøkter og pauser huskes når appen startes på nytt.
* Vaner du krysser av rett etter midnatt, føres på riktig dag.

### [1.3.0](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.2.0...v1.3.0) (2026-12-25)

### Nytt

* **Miniprikken:** Trykk på pillen øverst i vinduet, så blir appen til en liten prikk med klokka eller minuttene som er igjen. Dra den dit du vil. Hold musa over for å pause fokus og bytte sang, og trykk på den for å åpne appen igjen.
* **Dagen som prikker:** Forsiden viser hvor mye som er igjen av dagen. Hver prikk er en halvtime. Starter du en fokusøkt, viser raden økta i stedet. Velg når dagen din starter og slutter under Innstillinger, eller slå den av.

### Rettet

* Fokustimeren holder tiden også når vinduet er skjult lenge.
* Starter du Nowdot når den allerede er åpen, kommer vinduet fram i stedet for at det åpnes et nytt.

### [1.2.0](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.1.1...v1.2.0) (2026-12-25)

### Nytt navn og ikon

* Appen heter nå **Nowdot**, etter den røde prikken som viser minuttet du er i. Den har fått et nytt ikon.
* Oppgaver, notater, innstillinger og Spotify-innlogging følger med når Mitt Dashboard oppdateres.

### [1.1.1](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.1.0...v1.1.1) (2026-12-25)

### Rettet

* CPU-tallet under «Mer» viser nå hvor mye maskinen jobber. På Windows sto det alltid på 0 %.

### 1.1.0 (2026-12-25)

### Design

* Nytt utseende «Klar»: gråtoner, luft og én aksentfarge som bare markerer det som skjer nå. Ny skrift, Figtree.
* Faner nederst i stedet for én lang liste. Forsiden viser klokka, de tre neste oppgavene, fokustimeren og musikken.
* Fokustimeren er prikker, der hver prikk er ett minutt.
* Musikken kan styres fra alle faner.

### Endret

* Søkefeltet legger til en oppgave når du trykker `Enter`. Trykk pil ned og `Enter` for å søke på nettet.
* Farge fra albumomslaget er av som standard. Slå den på under Innstillinger.
* Maskinbruk er flyttet til «Mer», og «Last inn på nytt» til Innstillinger.
* En rekke i «Vaner» står til dagen er over, selv om du ikke har krysset av i dag ennå.
* Nye hurtigtaster: `Ctrl` + `K` for feltet på forsiden og `Ctrl` + `1` til `5` for fanene.

### [1.0.11](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.0.10...v1.0.11) (2026-12-16)

### Nytt

* Farge fra albumomslaget: aksentfargen glir over til hovedfargen i omslaget på sangen som spilles, med en svak glød bak omslaget. Fargen gjøres mørkere i lyst tema så alt er lett å lese. Kan slås av under Innstillinger → Aksentfarge.

### [1.0.10](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.0.9...v1.0.10) (2026-12-16)

### Design

* Nytt utseende «Blåtime»: nye farger, skriften Schibsted Grotesk (følger med appen) og egne ikoner og værsymboler i stedet for emoji.
* Stor rullende klokke øverst, med været og maskinbruk ved siden av.
* Lyst tema: velg Mørkt, Lyst eller Auto (følger Windows) under innstillinger.
* Bedre plass: værvarselet viser alle sju dager uten å rulle, nedtellinger og utklippstavle starter sammenfoldet.
* Tydeligere gjøremål: prioritetsknapp med tekst, filteret «Viktige», og telleren viser hvor mange som er igjen.

### Forbedringer

* Været husker stedet ditt og hentes automatisk når appen starter.
* Spotify-delen blinker ikke lenger hvert femte sekund, og volumglideren hopper ikke mens du drar i den.
* Søkemotoren huskes, og Esc lukker innstillinger og dialoger.
* Respekterer «reduser bevegelse» i Windows.

### [1.0.9](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.0.8...v1.0.9) (2026-12-16)

### Sikkerhet

* Spotify-innlogging med PKCE; appen inneholder ikke lenger noen Client Secret. Logg inn på Spotify én gang etter oppdateringen.

### [1.0.8](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.0.7...v1.0.8) (2026-04-15)

### [1.0.7](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.0.6...v1.0.7) (2026-04-14)

### [1.0.6](https://github.com/ShahiFtah/MITTDASHBOARD/compare/v1.0.5...v1.0.6) (2026-04-14)

### 1.0.5 (2026-04-13)
