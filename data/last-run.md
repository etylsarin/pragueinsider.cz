# Scan log — 2026-12-08

Scanned `2026-12-08T06:05:35.181Z`, window 21 days.

## Sources

- ✓ **praha.camp (CAMP)** — 3 new of 40 (0 off-topic, 0 covered, 37 outside window)
- ✓ **IPR Praha** — 1 new of 24 (0 off-topic, 0 covered, 23 outside window)
- ✓ **Dopravní podnik hl. m. Prahy** — 3 new of 10 (0 off-topic, 0 covered, 7 outside window)
- ✓ **PID / ROPID** — 3 new of 10 (7 off-topic, 0 covered, 0 outside window)
- ✓ **Klub Za starou Prahu** — 2 new of 10 (0 off-topic, 0 covered, 8 outside window)
- ✗ **archiweb.cz** — HTTP 429
- ✓ **Stavba** — 12 new of 20 (0 off-topic, 0 covered, 8 outside window)
- ✓ **ArchDaily** — 1 new of 18 (0 off-topic, 0 covered, 17 outside window)
- ✓ **Dezeen** — 0 new of 40 (0 off-topic, 0 covered, 40 outside window)
- ✓ **Zdopravy.cz** — 7 new of 40 (33 off-topic, 0 covered, 0 outside window)
- ✓ **ČT24 — Praha** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **iROZHLAS** — 0 new of 40 (40 off-topic, 0 covered, 0 outside window)
- ✓ **Prague Morning** — 1 new of 10 (9 off-topic, 0 covered, 0 outside window)
- ✓ **Expats.cz** — 0 new of 25 (25 off-topic, 0 covered, 0 outside window)
- ✓ **Městské části** — 6 new of 34 (28 off-topic, 0 covered, 0 outside window)
- ✓ **Prague City Tourism** — 0 new of 10 (4 off-topic, 0 covered, 6 outside window)

## Candidates — 39 in 37 clusters

1. `39` architecture — Praha hledá architekty pro konverzi Nákladového nádraží Žižkov
2. `37` development — Nová městská čtvrť na místě letňanské Avie
3. `32` development — Cihla ve dvou směrech: bytový dům v Nové Waltrovce
4. `30` architecture _[3 sources]_ — Město k nakousnutí. CAMP otevírá nové prostory v Karlíně
5. `30` architecture — Libeň mezi ulicí a dvorem
6. `28` architecture — Nová Českomoravská: proměna stanice i jejího okolí
7. `27` architecture — Secesní byt na nábřeží
8. `23` planning — Ivo Oberstein: Město žije jen tehdy, pokud má ulici
9. `22` transport — Změny jízdních řádů vlaků PID od 13. 12. 2026
10. `22` transport — Informace o povoleném odstranění dřevin v ulici Počernická
11. `22` architecture — Čitelná Praha: nový navigační systém pro město
12. `22` transport — Českomoravská pod povrchem, v hlavní roli sklo
13. `21` transport — Zmodernizovaný podchod a vestibul stanice metra Florenc C je ode dneška v provozu v plném rozsahu
14. `20` transport — Kvůli nové tramvajové trati na Jarov půjdou k zemi dva mosty. Místní se obávají odříznutí
15. `20` architecture — Pražský hrad v novém grafickém řádu
16. `19` transport — PID posílí pražskou MHD během adventních víkendů, častěji pojedou také autobusy na letiště
17. `19` architecture — Renesanční Praha královny Anny Jagellonské
18. `17` transport — Vánoční flotila DPP i letos rozzáří Prahu. Do pražských ulic vyjede v sobotu 28. listopadu
19. `16` architecture — Wardrobe House / ŠÉPKA ARCHITEKTI
20. `16` public-space — Rozsvěcení vánočních stromků v Praze 1
21. `15` public-space — Kácení bříz na Kampě
22. `15` transport — Provizoriu se snažíme vyhnout. Výměna konstrukce bude rychlá, říká šéf přípravy nového mostu na Výtoni
23. `14` transport — Obrazem: Dvě miliardy a 4,5 roku práce. Vestibul metra na Florenci se po složité výměně stropu otevřel
24. `14` development — Prague Plans New Cultural Center in Long-Abandoned Žižkov Building
25. `14` transport — Změny ve vedení dozorčí rady DPP
26. `13` transport — Potřebujeme ho na obranu území. Do boje za nový most na Výtoni se zapojila i armáda
27. `13` transport — Pozor na uzavírku části Nádražní
28. `13` development — Vedení Prahy 5 představilo ředitelům škol priority
29. `13` transport — Mobilní informační centrum PID Point: Jízdní řády na prosinec
30. `12` transport — Konec pevně přidělených nástupišť na Florenci. Cestující se nově musí řídit tabulemi
31. `11` transport — Praha zrušila výběr stavitele Terminálu Smíchov za 6,2 miliardy. Kvůli námitkám proběhne vyhodnocení znovu
32. `10` architecture — TZ: Praha 10 vyhlásila dotační program na obnovu památkově hodnotných objektů
33. `10` planning — PONDĚLKY • Jane Jacobs a Nový urbanismus
34. `9` development — Jak chutná, voní a svítí advent ve městě? Objevte ho s kalendářem CAMPu
35. `9` development — Město jako houba: Kam zmizí déšť, když zaprší?
36. `8` transport — Slibovali 219 korun za jízdenku Praha – Mnichov. Leo Express vysvětluje, proč je výrazně dražší
37. `6` development — ZRUŠENÍ PŘEDNÁŠKY SOLÁRNÍ EXPERIMENTY


## Decisions

Wrote 1, released 1 (the same story, featured as today's lead). Queue empty before and after. Validation and build green (180 posts).

**Sources:** **archiweb.cz still HTTP 429, eleventh run in a row** (since at least 25 Nov). Rate-limiting of the scraper's request pattern, not markup; a human needs to look at the adapter or its fetch frequency. Every other source returned normally.

Wrote:
- `smichov-terminal-builder-selection-cancelled` (transport, Zdopravy 310501, read in full): the new council cancelled the 5 Oct award of the CZK 6.197bn Nádraží Smíchov terminal contract after two objections and will re-evaluate the bids; the separate BOZP contract was also cancelled by ÚOHS. A decision reversed on a project we covered on 7 Oct, and contested. Single source, attributed throughout; Scheinherr's blame on the former mayor is flagged in the text as one side's account. Note: Zdopravy now calls 5 Oct the outgoing council's *penultimate* meeting; our 7 Oct article called it the last before the election. Left out of today's article rather than resolved; a human may want to check the October piece.

Skipped:
- Florenc C vestibule and underpass fully reopened (DPP press release, Zdopravy 310545): a construction finish that would clear the bar, but it is transport and Smíchov was the stronger, contested transport story. Stays in the digest; may be written tomorrow.
- Jarov tram line: two footbridges to be demolished, locals fear being cut off (Zdopravy 310428): transport, one-a-day limit; also the headline is about a pedestrian diversion "clear only until spring", so it needs reading for a decision before writing.
- PID train timetable changes from 13 Dec: annual timetable change; transport limit regardless.
- Žižkov former bathhouse on Husitská to become a House of Dance (Prague Morning): read in full. Thin: no body or decision named, no budget, no date; the project is "at the stage of preparing documentation". Wait for a Czech primary source (city or Praha 3) and a decision.
- Wardrobe House, Ořechovka (ArchDaily): a private villa extension, finished work, not a city story.
- Kampa: two dead birches felled (Praha 1): routine maintenance.
- Carried over from yesterday with no new decision, same reasons as logged on 7 Dec: Florenc platforms no longer assigned (operator business); Výtoň army case and Paidar interview (arguments, interview); Žižkov freight station competition (published 2 Dec); Libeň block (private competition, single trade source); Avia City (progress note); Nová Českomoravská, Českomoravská glass, Čitelná Praha, Prague Castle signage, Nová Waltrovka F10, Masarykovo nábřeží flat, Anna Jagellonská exhibition (finished work, interiors, exhibitions); Oberstein (2021 reprint); CAMP Karlín (institution about itself); Leo Express (operator business); DPP supervisory board (people); PID advent, DPP Christmas fleet, PID Point, Praha 1 trees, CAMP advent calendar, "Město jako houba" (seasonal/events/magazine); Nádražní closure (temporary); Počernická trees (works notice); Praha 10 heritage grants (annual call, no site); Praha 5 school priorities, Jane Jacobs lecture, cancelled solar lecture (not built-environment decisions / events).
