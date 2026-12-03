# Scan log — 2026-12-03

Scanned `2026-12-03T06:05:19.727Z`, window 21 days.

## Sources

- ✓ **praha.camp (CAMP)** — 3 new of 40 (0 off-topic, 0 covered, 37 outside window)
- ✓ **IPR Praha** — 1 new of 24 (0 off-topic, 0 covered, 23 outside window)
- ✓ **Dopravní podnik hl. m. Prahy** — 2 new of 10 (0 off-topic, 0 covered, 8 outside window)
- ✓ **PID / ROPID** — 2 new of 10 (5 off-topic, 0 covered, 3 outside window)
- ✓ **Klub Za starou Prahu** — 1 new of 10 (0 off-topic, 0 covered, 9 outside window)
- ✗ **archiweb.cz** — HTTP 429
- ✗ **Stavba** — fetch failed
- ✗ **ArchDaily** — fetch failed
- ✗ **Dezeen** — fetch failed
- ✓ **Zdopravy.cz** — 3 new of 40 (35 off-topic, 2 covered, 0 outside window)
- ✓ **ČT24 — Praha** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **iROZHLAS** — 0 new of 40 (40 off-topic, 0 covered, 0 outside window)
- ✓ **Prague Morning** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **Expats.cz** — 2 new of 25 (23 off-topic, 0 covered, 0 outside window)
- ✓ **Městské části** — 6 new of 34 (28 off-topic, 0 covered, 0 outside window)
- ✓ **Prague City Tourism** — 0 new of 10 (4 off-topic, 0 covered, 6 outside window)

## Candidates — 20 in 18 clusters

1. `30` architecture _[3 sources]_ — Centrum architektury a městského plánování otevírá nové prostory v Karlíně
2. `27` transport — Pražský Semmering čeká revoluce. Pojede tu nejvíce pravidelných osobních vlaků v historii
3. `19` public-space — Prague plans massive new neighborhood with 4,500 homes, schools, and parks
4. `19` transport — PID posílí pražskou MHD během adventních víkendů, častěji pojedou také autobusy na letiště
5. `17` transport — Vánoční flotila DPP i letos rozzáří Prahu. Do pražských ulic vyjede v sobotu 28. listopadu
6. `15` public-space — Rozsvěcení vánočních stromků v Praze 1
7. `14` transport — Na střechu tramvaje v Praze spadla žena, zřejmě se pokusila o sebevraždu
8. `14` transport — Změny ve vedení dozorčí rady DPP
9. `13` development — Vedení Prahy 5 představilo ředitelům škol priority
10. `13` planning — Na radnici zavítali bývalí zaměstnanci
11. `13` transport — Mobilní informační centrum PID Point: Jízdní řády na prosinec
12. `12` transport — Po neúspěchu v Brně míří Aeroitalia do Prahy. Nabídne spojení s Římem
13. `11` public-space — Pokácení lípy na Alšově nábřeží
14. `10` public-space — Ošetření stromů na Ortenově náměstí
15. `10` planning — PONDĚLKY • Jane Jacobs a Nový urbanismus
16. `9` development — Jak chutná, voní a svítí advent ve městě? Objevte ho s kalendářem CAMPu
17. `9` development — Město jako houba: Kam zmizí déšť, když zaprší?
18. `6` transport — Christmas and New Year's public transport in Prague: Everything you need to know


## Decisions

Wrote 0, released 0. Queue empty before and after; `release.mjs` reported "Queue is empty."

Skipped:
- Letňany: Central Group and Penta Real Estate to build ~4,500 flats for ~10,000 people on ~30 ha between Kbelská and Tupolevova, CZK 35bn, start 2030, finish 2040 (Expats, 2 Dec) — the strongest candidate and a real one to watch, but held: it is a developers' announcement with no public decision behind it (design to be presented autumn 2027), and the only readable account is Expats' two-minute rewrite of iDNES and Forbes. The fuller reports (Seznam Zprávy, Echo24) are unreachable from this environment — DNS refused by the egress allowlist — so the joint-venture details could not be read or cross-checked. Write it when a primary is readable, or when it clears a planning step.
- Pražský Semmering: S65 half-hourly at peak, through trains to Středokluky and Noutonice, 28 weekday pairs from 13 Dec (Zdopravy, 2 Dec) — timetable detail of the change already covered on 22 Nov (`s65-semmering-stadlers-ten-minutes-faster`) and 2 Dec (Kladno BEMU); nothing newly decided.
- Woman fell onto a tram roof near Palmovka (Zdopravy) — incident.
- Aeroitalia Prague–Rome route (Zdopravy) — operator business, airline routes.
- CAMP opens Karlín premises (Praha 8, IPR, CAMP; 3 sources) — institution talking about itself; the move was covered 2 Oct.
- PID advent weekend reinforcements, DPP Christmas fleet, PID Point December timetable, Expats Christmas transport guide, Praha 1 Christmas trees — seasonal and notices.
- DPP supervisory board chair resigns — people, no built-environment decision.
- Praha 5 school priorities for 2026–30 — policy statement with no site, budget or decision; local.
- Praha 5 former staff reunion, Za starou Prahu Jane Jacobs lecture, CAMP advent calendar — events.
- Alšovo nábřeží dead lime felled and replaced (Praha 1), Ortenovo náměstí tree care (Praha 7) — routine maintenance.
- "Město jako houba" (CAMP) — feature; nothing decided.

Source errors:
- archiweb.cz — HTTP 429 again (also 25, 26, 27, 29 Nov, 2 Dec). Rate-limited, not markup.
- Stavba, ArchDaily, Dezeen — "fetch failed" again, every run since they were added. Almost certainly missing from the environment egress allowlist; needs a human.
