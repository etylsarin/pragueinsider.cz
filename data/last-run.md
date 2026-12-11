# Scan log — 2026-12-11

Scanned `2026-12-11T06:05:29.587Z`, window 21 days.

## Sources

- ✓ **praha.camp (CAMP)** — 3 new of 40 (0 off-topic, 0 covered, 37 outside window)
- ✓ **IPR Praha** — 1 new of 24 (0 off-topic, 0 covered, 23 outside window)
- ✓ **Dopravní podnik hl. m. Prahy** — 1 new of 10 (0 off-topic, 1 covered, 8 outside window)
- ✓ **PID / ROPID** — 4 new of 10 (6 off-topic, 0 covered, 0 outside window)
- ✓ **Klub Za starou Prahu** — 2 new of 10 (0 off-topic, 0 covered, 8 outside window)
- ✗ **archiweb.cz** — HTTP 429
- ✓ **Stavba** — 9 new of 20 (0 off-topic, 0 covered, 11 outside window)
- ✓ **ArchDaily** — 1 new of 18 (0 off-topic, 0 covered, 17 outside window)
- ✓ **Dezeen** — 0 new of 40 (0 off-topic, 0 covered, 40 outside window)
- ✓ **Zdopravy.cz** — 5 new of 40 (35 off-topic, 0 covered, 0 outside window)
- ✓ **ČT24 — Praha** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **iROZHLAS** — 1 new of 40 (39 off-topic, 0 covered, 0 outside window)
- ✓ **Prague Morning** — 2 new of 10 (8 off-topic, 0 covered, 0 outside window)
- ✓ **Expats.cz** — 1 new of 25 (24 off-topic, 0 covered, 0 outside window)
- ✓ **Městské části** — 6 new of 37 (31 off-topic, 0 covered, 0 outside window)
- ✓ **Prague City Tourism** — 0 new of 10 (4 off-topic, 0 covered, 6 outside window)

## Candidates — 36 in 33 clusters

1. `39` architecture — Praha hledá architekty pro konverzi Nákladového nádraží Žižkov
2. `37` development — Nová městská čtvrť na místě letňanské Avie
3. `32` development — Cihla ve dvou směrech: bytový dům v Nové Waltrovce
4. `30` architecture _[3 sources]_ — Město k nakousnutí. CAMP otevírá nové prostory v Karlíně
5. `30` architecture — Libeň mezi ulicí a dvorem
6. `27` architecture — Secesní byt na nábřeží
7. `23` planning — Ivo Oberstein: Město žije jen tehdy, pokud má ulici
8. `22` transport — Změny jízdních řádů vlaků PID od 13. 12. 2026
9. `22` transport — Informace o povoleném odstranění dřevin v ulici Počernická
10. `21` architecture — ARCHIP jako první česká škola získal akreditaci RIBA
11. `20` architecture — Pražský hrad v novém grafickém řádu
12. `19` transport — Rekonstrukce stanic metra: Finiš na Floře, start na Hradčanské a plány na příští roky
13. `19` transport — Train strikes and injures civilian in Prague, halting service between Dejvice and Bubny
14. `19` transport — PID posílí pražskou MHD během adventních víkendů, častěji pojedou také autobusy na letiště
15. `17` transport — December 16: Live Music Returns to Two Prague Metro Stations
16. `16` architecture — Wardrobe House / ŠÉPKA ARCHITEKTI
17. `16` public-space — Rozsvěcení vánočních stromků v Praze 1
18. `15` transport — Konec 810, přesuny syslografů a návrat vlaků z Kladna do centra Prahy. Jak se změní jízdní řád v systému PID
19. `15` public-space — Dřevěné atrakce a naučná stezka: Park Dlážděnka v Praze 8 má nové dětské hřiště
20. `15` public-space — Kácení bříz na Kampě
21. `14` transport — Změny ve vedení dozorčí rady DPP
22. `13` public-space — Vánoční trhy versus veřejný prostor: Komu patří pražská náměstí v adventu?
23. `13` transport — Mobilní informační centrum PID Point: Jízdní řády na prosinec
24. `11` transport — Z Prahy do Jihlavy za 20 Kč. RegioJet vyráží na generální zkoušku před převzetím rychlíků
25. `10` transport — Příští rok plánuje Praha utratit přes 142 miliard. Část peněz půjde i na přípravu městského okruhu
26. `10` architecture — TZ: Praha 10 vyhlásila dotační program na obnovu památkově hodnotných objektů
27. `10` planning — PONDĚLKY • Jane Jacobs a Nový urbanismus
28. `9` transport — Parkování v zónách placeného stání po dobu vánočních svátků a prázdnin
29. `9` transport — RegioJet se přiblížil stavbě vlastního pražského depa. Začaly přípravné práce
30. `9` architecture — Escape to the Hills: Bella View Offers Cabin Retreats 45 Minutes from Prague
31. `9` development — Jak chutná, voní a svítí advent ve městě? Objevte ho s kalendářem CAMPu
32. `7` transport — Do Tater za tisícovku, do Dolomit za devět tisíc. Praha má další linku pro lyžaře
33. `6` development — ZRUŠENÍ PŘEDNÁŠKY SOLÁRNÍ EXPERIMENTY


## Decisions

Wrote 0, released 0. Queue empty before and after. Validation and build green (182 posts).

**Sources:** **archiweb.cz still HTTP 429, fourteenth run in a row** (since at least 25 Nov). This is rate-limiting of the scraper's request pattern, not broken markup. A human needs to look at the adapter or at how often it fetches. Every other source returned normally. ČT24 and Dezeen returned 0 new, which is normal for them.

Wrote: nothing. No new candidate clears the bar today.

Skipped:
- "Příští rok plánuje Praha utratit přes 142 miliard…" (iROZHLAS): could not be read. irozhlas.cz returns 403 to WebFetch and a JS/cookie wall to curl, and no second outlet carries it, so the story cannot be sourced from the article. The headline describes a budget proposal (*plánuje*), not an approved budget. Write it when the city council passes the 2027 budget, from a source that can be fetched.
- "Rekonstrukce stanic metra: Finiš na Floře, start na Hradčanské…" (Zdopravy 310875, read in full): a roundup of dates already reported. Flora reopens end of Feb 2027 and Hradčanská closes 16 Jan–Dec 2027 (covered 25 Aug and 4 Nov). The rest is intentions for next year: Strašnická lift, a Rajská zahrada tender, a permit application and tender for Želivského, Florenc B from 2031, Kačerov slab with a private landowner. It is a progress note, and nothing new has been decided. Write Želivského or Rajská zahrada when a tender is actually announced.
- Train hits a person near Hradčanská (Expats.cz): incident.
- PID train and bus timetable changes from 13 Dec, "Konec 810…" (PID, Zdopravy): annual timetable change.
- RegioJet Jihlava trial run, RegioJet depot preparatory works (Zdopravy 310756), SkyAlps Prague–Bolzano: operator business. The depot can be revisited when main construction starts.
- Metro live music, Bella View cabins (Prague Morning): events and promotion.
- Carried over with no new decision, for the same reasons logged 7–10 Dec: Žižkov freight station competition (published 2 Dec); Avia City (progress note); Libeň block at Elsnicovo náměstí (private competition, single trade source); Nová Waltrovka F10, Masarykovo nábřeží flat, Wardrobe House, Prague Castle signage (finished private work, interiors, wayfinding); ARCHIP RIBA accreditation (institution about itself); Oberstein (2021 reprint); CAMP Karlín (institution about itself); DPP supervisory board (people); PID advent, PID Point, Praha 1 trees, CAMP advent calendar, Vánoční trhy opinion piece (seasonal); Počernická trees (works notice); Kampa birches (maintenance); Park Dlážděnka playground (local); Praha 10 heritage grants (annual call); Praha 10 Christmas parking (temporary); Jane Jacobs lecture, cancelled solar lecture (events).

