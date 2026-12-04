# Scan log — 2026-12-04

Scanned `2026-12-04T06:04:57.376Z`, window 21 days.

## Sources

- ✓ **praha.camp (CAMP)** — 3 new of 40 (0 off-topic, 0 covered, 37 outside window)
- ✓ **IPR Praha** — 1 new of 24 (0 off-topic, 0 covered, 23 outside window)
- ✓ **Dopravní podnik hl. m. Prahy** — 2 new of 10 (0 off-topic, 0 covered, 8 outside window)
- ✓ **PID / ROPID** — 2 new of 10 (5 off-topic, 0 covered, 3 outside window)
- ✓ **Klub Za starou Prahu** — 2 new of 10 (0 off-topic, 0 covered, 8 outside window)
- ✗ **archiweb.cz** — HTTP 429
- ✗ **Stavba** — fetch failed
- ✗ **ArchDaily** — fetch failed
- ✗ **Dezeen** — fetch failed
- ✓ **Zdopravy.cz** — 4 new of 40 (36 off-topic, 0 covered, 0 outside window)
- ✓ **ČT24 — Praha** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **iROZHLAS** — 0 new of 40 (40 off-topic, 0 covered, 0 outside window)
- ✓ **Prague Morning** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **Expats.cz** — 2 new of 25 (23 off-topic, 0 covered, 0 outside window)
- ✓ **Městské části** — 9 new of 34 (25 off-topic, 0 covered, 0 outside window)
- ✓ **Prague City Tourism** — 0 new of 10 (4 off-topic, 0 covered, 6 outside window)

## Candidates — 25 in 23 clusters

1. `30` architecture _[3 sources]_ — Centrum architektury a městského plánování otevírá nové prostory v Karlíně
2. `27` transport — Pražský Semmering čeká revoluce. Pojede tu nejvíce pravidelných osobních vlaků v historii
3. `22` transport — Informace o povoleném odstranění dřevin v ulici Počernická
4. `19` public-space — Prague plans massive new neighborhood with 4,500 homes, schools, and parks
5. `19` transport — PID posílí pražskou MHD během adventních víkendů, častěji pojedou také autobusy na letiště
6. `17` transport — Vánoční flotila DPP i letos rozzáří Prahu. Do pražských ulic vyjede v sobotu 28. listopadu
7. `15` transport — Den D pro Výtoňský most: SŽ oznámí plánovaný postup, ten však nejspíše rozpoutá další spory
8. `15` public-space — Rozsvěcení vánočních stromků v Praze 1
9. `14` transport — Na střechu tramvaje v Praze spadla žena, zřejmě se pokusila o sebevraždu
10. `14` transport — Změny ve vedení dozorčí rady DPP
11. `13` transport — Pozor na uzavírku části Nádražní
12. `13` development — Vedení Prahy 5 představilo ředitelům škol priority
13. `13` planning — Na radnici zavítali bývalí zaměstnanci
14. `13` transport — Mobilní informační centrum PID Point: Jízdní řády na prosinec
15. `12` transport — Po neúspěchu v Brně míří Aeroitalia do Prahy. Nabídne spojení s Římem
16. `11` public-space — Pokácení lípy na Alšově nábřeží
17. `10` architecture — TZ: Praha 10 vyhlásila dotační program na obnovu památkově hodnotných objektů
18. `10` public-space — Ošetření stromů na Ortenově náměstí
19. `10` planning — PONDĚLKY • Jane Jacobs a Nový urbanismus
20. `9` development — Jak chutná, voní a svítí advent ve městě? Objevte ho s kalendářem CAMPu
21. `9` development — Město jako houba: Kam zmizí déšť, když zaprší?
22. `6` development — ZRUŠENÍ PŘEDNÁŠKY SOLÁRNÍ EXPERIMENTY
23. `6` transport — Christmas and New Year's public transport in Prague: Everything you need to know


## Decisions

Wrote 0, released 0. Queue empty before and after; `release.mjs` reported "Queue is empty." Validation and build green.

**Sources down for the seventh run in a row (since at least 26 Nov):** archiweb.cz (HTTP 429), Stavba, ArchDaily, Dezeen (fetch failed). Checked this run: www.stavbaweb.cz, www.archdaily.com and www.dezeen.com are refused by the environment's egress proxy (403, host not allowed) — an allowlist gap, not broken adapters. www.archiweb.cz answers 200 on its root, so its 429 is rate-limiting of the scraper's request. Needs a human: add the three hosts to the environment allowlist, and look at the archiweb adapter's request pattern. These are the architecture sources, so the architecture desk is running blind.

Skipped:
- Výtoňský most: SŽ to announce its next step today; per Zdopravy's unnamed sources, new three-track deck on the original piers based on the 2T engineering competition design, no restoration of the steel structure (Zdopravy, 4 Dec 05:00) — the most important item in the digest, but it is a preview of a decision not yet announced, sourced anonymously. Write it when SŽ's announcement is published; it should reach tomorrow's digest.
- Letňany: Central Group + Penta, ~4,500 flats, CZK 35bn, start 2030 (Expats, 2 Dec) — still held for the same reason as yesterday: developers' announcement with no public decision, and the primaries (iDNES, Seznam Zprávy, Echo24, Forbes, the developers' own sites) are all refused by the egress proxy, so only Expats' rewrite is readable.
- Praha 10 grant programme for restoring heritage-valued buildings, applications 1 Dec 2026–31 Mar 2027 — a borough's annual subsidy call; no site and no reader interest beyond Praha 10.
- Počernická (Praha 10): last trees felled for the Karáný water-main and utility relocation works, permitted earlier by the Magistrát — works notice for a project already under way; nothing newly decided.
- Pražský Semmering S65 timetable (Zdopravy, 2 Dec) — timetable detail of a change covered 22 Nov and 2 Dec.
- CAMP opens Karlín premises (Praha 8, IPR, CAMP; 3 sources) — institution talking about itself; the move was covered 2 Oct.
- Woman fell onto a tram roof (Zdopravy) — incident.
- Aeroitalia Prague–Rome (Zdopravy) — operator business.
- DPP supervisory board changes — people, no built-environment decision.
- PID advent reinforcements, DPP Christmas fleet, PID Point December timetable, Expats Christmas transport guide, Praha 1 Christmas trees, CAMP advent calendar — seasonal and notices.
- Nádražní closure (Praha 5) — temporary disruption.
- Praha 5 school priorities — policy statement, no site or budget; Praha 5 former staff reunion, Jane Jacobs lecture, cancelled solar lecture — events.
- Alšovo nábřeží lime felled (Praha 1), Ortenovo náměstí tree care (Praha 7) — routine maintenance.
