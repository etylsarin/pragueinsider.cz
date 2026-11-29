# Scan log — 2026-11-29

Scanned `2026-11-29T06:05:01.593Z`, window 21 days.

## Sources

- ✓ **praha.camp (CAMP)** — 3 new of 40 (0 off-topic, 0 covered, 37 outside window)
- ✓ **IPR Praha** — 1 new of 24 (0 off-topic, 0 covered, 23 outside window)
- ✓ **Dopravní podnik hl. m. Prahy** — 4 new of 10 (0 off-topic, 0 covered, 6 outside window)
- ✓ **PID / ROPID** — 2 new of 10 (6 off-topic, 0 covered, 2 outside window)
- ✓ **Klub Za starou Prahu** — 1 new of 10 (0 off-topic, 0 covered, 9 outside window)
- ✗ **archiweb.cz** — HTTP 429
- ✗ **Stavba** — fetch failed
- ✗ **ArchDaily** — fetch failed
- ✗ **Dezeen** — fetch failed
- ✓ **Zdopravy.cz** — 5 new of 40 (35 off-topic, 0 covered, 0 outside window)
- ✓ **ČT24 — Praha** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **iROZHLAS** — 0 new of 40 (40 off-topic, 0 covered, 0 outside window)
- ✓ **Prague Morning** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **Expats.cz** — 0 new of 25 (25 off-topic, 0 covered, 0 outside window)
- ✓ **Městské části** — 6 new of 32 (26 off-topic, 0 covered, 0 outside window)
- ✓ **Prague City Tourism** — 0 new of 10 (5 off-topic, 0 covered, 5 outside window)

## Candidates — 22 in 21 clusters

1. `25` transport — Významná dopravní opatření v Praze 4 související se stavbou metra D a dalšími návaznými projekty
2. `24` architecture — Přehled akcí na tento týden
3. `22` public-space — Na kluzišti se proháněl i Asterix s Obelixem
4. `20` public-space — Revitalizace Kampy má začít v březnu 2027. Park zůstane průchozí
5. `19` transport — Další nové tramvaje a autem do centra jen s parkovacím oprávněním. Šéf pražské dopravy popisuje své plány
6. `19` transport — PID posílí pražskou MHD během adventních víkendů, častěji pojedou také autobusy na letiště
7. `17` architecture _[2 sources]_ — Knižní hostina v industriální hale. Centrum architektury a městského plánování otevírá nové prostory v Karlíně
8. `17` transport — Vánoční flotila DPP i letos rozzáří Prahu. Do pražských ulic vyjede v sobotu 28. listopadu
9. `16` transport — Obrazem: Od historických tramvají po trolejbus. Prahou projela vánoční flotila
10. `14` transport — Proměna Ruzyně může začít. Parkovací dům za 1,6 miliardy má zhotovitele
11. `14` transport — Změny ve vedení dozorčí rady DPP
12. `14` transport — Mobilní informační centrum PID Point: Jízdní řády na listopad a prosinec
13. `14` transport — Dopravní opatření v pražské MHD v souvislosti s veřejnými akcemi 15. a 17. listopadu
14. `14` planning — Čím lépe pochopíme, co se děje za Prahou, tím lépe dokážeme plánovat uvnitř metropole, říká ředitel Sekce metropolitního plánování Michal Leňo
15. `12` planning — Praha 5 má nové vedení
16. `11` transport — Od řízení pražského metra k řízení provozu v RegioJetu. Ptejte se provozního ředitele Davida Philippa
17. `10` transport — Ani letenky za pár stovek zřejmě nestačily. Ryanair vyřadil z nabídky linku z Prahy do Poznaně
18. `10` public-space — Ošetření stromů na Ortenově náměstí
19. `10` development — Praha 7 zlepšuje dostupnost lékařské péče
20. `10` planning — PONDĚLKY • Jane Jacobs a Nový urbanismus
21. `9` development — Město jako houba: Kam zmizí déšť, když zaprší?


## Decisions

Wrote 1, released 1 (`airport-parking-house-b-gemo-contract`, transport, featured as the day's lead). Queue now empty.

Wrote:
- Prague Airport awards parking house B to GEMO, CZK 1.6bn excl. VAT, design & build (Zdopravy, 28 Nov) — a signed contractor for the first building of the forecourt rebuild, with a new MHD terminal on its ground floor; works start early 2027 (slipped from autumn 2026). Single outlet relaying the airport's announcement, attributed as such. Pinned to the Terminál 2 gazetteer point (same as the October Skywalk article); the site is the surface car park between the Courtyard by Marriott and T2, which Nominatim could not resolve. The day's one transport story.

Source errors:
- archiweb.cz — HTTP 429 again (also 25, 26, 27 Nov). Rate-limited, not markup.
- Stavba, ArchDaily, Dezeen — "fetch failed" on every run since PR #40 added them. Almost certainly missing from the environment egress allowlist; needs a human.

Skipped:
- Adam Scheinherr interview on his plans (Zdopravy, 28 Nov) — intentions of a new deputy mayor, nothing decided; write the decisions when they come.
- RegioJet operations director Q&A, Ryanair drops Prague–Poznań — operator business.
- Kampa revitalisation from March 2027 (Praha 1) — schedule for a contract covered 18 Sep; write at construction start.
- Praha 7 building permit for doctors' surgeries in Janovského — local service fit-out; would not matter to a reader in another district.
- Change of DPP supervisory board chair — people, no decision.
- PID advent weekend reinforcements, DPP Christmas fleet (two items), PID Point timetable, 15/17 Nov MHD measures — seasonal, notices, past diversions.
- Metro D traffic measures in Praha 4 (DPP, 10 Nov) — covered 11 Nov.
- CAMP opens new Karlín premises (IPR + CAMP) — institution talking about itself; the move was covered 2 Oct.
- Praha 5 new leadership — borough politics, no built-environment decision.
- Praha 5 events list, Praha 5 rink, Za starou Prahu Jane Jacobs lecture — events.
- Michal Leňo interview, "Město jako houba" (CAMP) — features; nothing decided.
- Ortenovo náměstí tree care (Praha 7) — routine maintenance.
