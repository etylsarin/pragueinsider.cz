# Scan log — 2026-12-02

Scanned `2026-12-02T06:05:28.386Z`, window 21 days.

## Sources

- ✓ **praha.camp (CAMP)** — 3 new of 40 (0 off-topic, 0 covered, 37 outside window)
- ✓ **IPR Praha** — 1 new of 24 (0 off-topic, 0 covered, 23 outside window)
- ✓ **Dopravní podnik hl. m. Prahy** — 3 new of 10 (0 off-topic, 0 covered, 7 outside window)
- ✓ **PID / ROPID** — 2 new of 10 (5 off-topic, 0 covered, 3 outside window)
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
- ✓ **Městské části** — 5 new of 33 (28 off-topic, 0 covered, 0 outside window)
- ✓ **Prague City Tourism** — 0 new of 10 (3 off-topic, 0 covered, 7 outside window)

## Candidates — 20 in 18 clusters

1. `34` transport — Nákladové nádraží Žižkov se promění v nové centrum města. Praha začala v soutěži hledat jeho podobu
2. `30` architecture _[3 sources]_ — Centrum architektury a městského plánování otevírá nové prostory v Karlíně
3. `19` transport — PID posílí pražskou MHD během adventních víkendů, častěji pojedou také autobusy na letiště
4. `18` transport — Z Kladna do Prahy přes Semmering. Kraj schválil nasazení jednotek BEMU, pomohou při čekání na modernizaci
5. `18` transport — Na pražském hlavním nádraží byl krátce zastaven provoz. Vypadlo zabezpečovací zařízení
6. `17` transport — Scheinherr: Zastavení prací na Libeňském soumostí mi trhá srdce inženýra. U Výtoňského mostu se obávám obcházení zákona
7. `17` transport — Vánoční flotila DPP i letos rozzáří Prahu. Do pražských ulic vyjede v sobotu 28. listopadu
8. `14` transport — Změny ve vedení dozorčí rady DPP
9. `14` transport — Dopravní opatření v pražské MHD v souvislosti s veřejnými akcemi 15. a 17. listopadu
10. `13` planning — Na radnici zavítali bývalí zaměstnanci
11. `13` transport — Mobilní informační centrum PID Point: Jízdní řády na prosinec
12. `12` planning — Praha 5 má nové vedení
13. `11` public-space — Pokácení lípy na Alšově nábřeží
14. `10` transport — V Praze končí omezení, které komplikovalo provoz na severu. Cínovecká bude do večera průjezdná
15. `10` public-space — Ošetření stromů na Ortenově náměstí
16. `10` planning — PONDĚLKY • Jane Jacobs a Nový urbanismus
17. `9` development — Jak chutná, voní a svítí advent ve městě? Objevte ho s kalendářem CAMPu
18. `9` development — Město jako houba: Kam zmizí déšť, když zaprší?


## Decisions

Wrote 2, released 2 (`zizkov-freight-station-competition-conditions`, architecture, featured as the day's lead; `kladno-trains-via-prague-semmering-bemu-2029`, transport). Queue now empty.

Wrote:
- Žižkov freight station: city council approves conditions of an open two-stage competition run by TCP (Zdopravy, 30 Nov) — a decision with money (CZK 7.65m prizes), dates (phase 1 by 31 May 2027, result Dec 2027) and a brief for the city's own listed building. Single outlet, attributed. Pinned to the gazetteer's freight-yard point.
- Central Bohemia approves BEMU 145 units for Prague–Kladno from 2029, routed via the Prague Semmering (Zdopravy, 30 Nov) — regional assembly decision changing how the Kladno service enters Prague. The day's one transport story. A route, not a site, so no pin.

Source errors:
- archiweb.cz — HTTP 429 again (also 25, 26, 27, 29 Nov). Rate-limited, not markup.
- Stavba, ArchDaily, Dezeen — "fetch failed" again, every run since PR #40 added them. Almost certainly missing from the environment egress allowlist; needs a human.

Skipped:
- Scheinherr on halting work on the Libeň bridge complex and Výtoň (Zdopravy, 28 Nov) — a deputy mayor's views in interview; the halt itself was covered 19 Nov.
- Praha hl. n. signalling outage (Zdopravy) — incident.
- Cínovecká restriction ends early (Zdopravy) — temporary disruption.
- CAMP opens Karlín premises (Praha 8, IPR, CAMP; 3 sources) — institution talking about itself; the move was covered 2 Oct.
- PID advent weekend reinforcements, DPP Christmas fleet, PID Point timetable, 15/17 Nov MHD measures — seasonal, notices, past diversions.
- Change of DPP supervisory board chair, Praha 5 new leadership — people, no built-environment decision.
- Praha 5 former staff reunion, Za starou Prahu Jane Jacobs lecture, CAMP advent calendar — events.
- Alšovo nábřeží dead lime felled and replaced (Praha 1), Ortenovo náměstí tree care (Praha 7) — routine maintenance.
- "Město jako houba" (CAMP) — feature; nothing decided.

