# Scan log — 2026-12-07

Scanned `2026-12-07T06:05:34.330Z`, window 21 days.

## Sources

- ✓ **praha.camp (CAMP)** — 3 new of 40 (0 off-topic, 0 covered, 37 outside window)
- ✓ **IPR Praha** — 1 new of 24 (0 off-topic, 0 covered, 23 outside window)
- ✓ **Dopravní podnik hl. m. Prahy** — 2 new of 10 (0 off-topic, 0 covered, 8 outside window)
- ✓ **PID / ROPID** — 2 new of 10 (7 off-topic, 0 covered, 1 outside window)
- ✓ **Klub Za starou Prahu** — 2 new of 10 (0 off-topic, 0 covered, 8 outside window)
- ✗ **archiweb.cz** — HTTP 429
- ✓ **Stavba** — 12 new of 20 (0 off-topic, 0 covered, 8 outside window)
- ✓ **ArchDaily** — 0 new of 18 (0 off-topic, 0 covered, 18 outside window)
- ✓ **Dezeen** — 0 new of 40 (0 off-topic, 0 covered, 40 outside window)
- ✓ **Zdopravy.cz** — 5 new of 40 (33 off-topic, 2 covered, 0 outside window)
- ✓ **ČT24 — Praha** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **iROZHLAS** — 1 new of 40 (39 off-topic, 0 covered, 0 outside window)
- ✓ **Prague Morning** — 1 new of 10 (9 off-topic, 0 covered, 0 outside window)
- ✓ **Expats.cz** — 0 new of 25 (25 off-topic, 0 covered, 0 outside window)
- ✓ **Městské části** — 7 new of 33 (26 off-topic, 0 covered, 0 outside window)
- ✓ **Prague City Tourism** — 0 new of 10 (4 off-topic, 0 covered, 6 outside window)

## Candidates — 36 in 34 clusters

1. `39` architecture — Praha hledá architekty pro konverzi Nákladového nádraží Žižkov
2. `37` development — Nová městská čtvrť na místě letňanské Avie
3. `32` development — Cihla ve dvou směrech: bytový dům v Nové Waltrovce
4. `30` architecture _[3 sources]_ — Město k nakousnutí. CAMP otevírá nové prostory v Karlíně
5. `30` architecture — Libeň mezi ulicí a dvorem
6. `28` architecture — Nová Českomoravská: proměna stanice i jejího okolí
7. `27` architecture — Secesní byt na nábřeží
8. `25` transport — Prague Approves New Railway Bridge at Výtoň, Construction to Finish by 2031
9. `23` planning — Ivo Oberstein: Město žije jen tehdy, pokud má ulici
10. `22` transport — Informace o povoleném odstranění dřevin v ulici Počernická
11. `22` architecture — Čitelná Praha: nový navigační systém pro město
12. `22` transport — Českomoravská pod povrchem, v hlavní roli sklo
13. `20` architecture — Pražský hrad v novém grafickém řádu
14. `19` transport — PID posílí pražskou MHD během adventních víkendů, častěji pojedou také autobusy na letiště
15. `19` architecture — Renesanční Praha královny Anny Jagellonské
16. `17` transport — Vánoční flotila DPP i letos rozzáří Prahu. Do pražských ulic vyjede v sobotu 28. listopadu
17. `15` transport — Provizoriu se snažíme vyhnout. Výměna konstrukce bude rychlá, říká šéf přípravy nového mostu na Výtoni
18. `15` transport — Souběh uzavírek způsobil na severu Prahy kolony. Tohle už se opravdu nestane, slibuje Hájek z TSK
19. `15` public-space — Rozsvěcení vánočních stromků v Praze 1
20. `14` transport — Změny ve vedení dozorčí rady DPP
21. `13` transport — Potřebujeme ho na obranu území. Do boje za nový most na Výtoni se zapojila i armáda
22. `13` transport — Pozor na uzavírku části Nádražní
23. `13` development — Vedení Prahy 5 představilo ředitelům škol priority
24. `13` planning — Na radnici zavítali bývalí zaměstnanci
25. `13` transport — Mobilní informační centrum PID Point: Jízdní řády na prosinec
26. `12` transport — Konec pevně přidělených nástupišť na Florenci. Cestující se nově musí řídit tabulemi
27. `11` public-space — Pokácení lípy na Alšově nábřeží
28. `10` architecture — TZ: Praha 10 vyhlásila dotační program na obnovu památkově hodnotných objektů
29. `10` planning — PONDĚLKY • Jane Jacobs a Nový urbanismus
30. `9` transport — Praha – Mnichov: Stejný vlak, stejné místo a cena 935 Kč i 1414 Kč. Leo Express zavedl svéráznou cenotvorbu
31. `9` development — Jak chutná, voní a svítí advent ve městě? Objevte ho s kalendářem CAMPu
32. `9` development — Město jako houba: Kam zmizí déšť, když zaprší?
33. `8` transport — Slibovali 219 korun za jízdenku Praha – Mnichov. Leo Express vysvětluje, proč je výrazně dražší
34. `6` development — ZRUŠENÍ PŘEDNÁŠKY SOLÁRNÍ EXPERIMENTY


## Decisions

Wrote 0, released 0. Queue empty before and after. Validation and build green (179 posts).

**Sources:** **archiweb.cz still HTTP 429, tenth run in a row** (since at least 25 Nov). The scraper's requests are being rate-limited; the markup is not the problem. A human needs to look at the adapter, or at how often it fetches. Every other source returned normally.

The digest is the same as yesterday's except for one new item (iROZHLAS, TSK closures). Nothing new has been decided on the carried-over stories, so yesterday's skip reasons stand for all of them.

Skipped:
- North Prague congestion from overlapping closures; TSK's Hájek promises it will not happen again (iROZHLAS, 6 Dec). This is temporary disruption plus a promise, with no decision, rule or budget in the headline. The page is also behind a Cloudflare JS challenge (WebFetch 403, curl gets the challenge page), so it could not be read or sourced. Write it only if TSK adopts a formal coordination rule.
- Florenc: platforms no longer assigned in advance (Zdopravy). This is the bus station operator changing its own process, which counts as operator business, not city policy.
- Výtoň: the army's case for a new bridge (Zdopravy 310274), the Paidar interview (Zdopravy 310316) and Prague Morning's write-up. Arguments, an interview and a repeat of the decision already covered on 5 Dec.
- Žižkov freight station competition conditions (Stavba): already published 2 Dec.
- Libeň block at Elsnicovo náměstí (Stavba): a private developer's competition result from a single trade source. No public planning stage cleared.
- Avia City, Letňany (Stavba): progress note; nothing decided since.
- Nová Českomoravská vestibule, Českomoravská platform glass, Čitelná Praha wayfinding, Prague Castle signage, Nová Waltrovka F10, Masarykovo nábřeží flat, Anna Jagellonská exhibition: write-ups of finished work, interiors and exhibitions. Ivo Oberstein: a reprint of a 2021 interview.
- CAMP opens Karlín premises (3 sources): an institution talking about itself. The move was covered 2 Oct.
- Leo Express Prague–Munich pricing (two Zdopravy pieces): operator business.
- DPP supervisory board changes: people.
- PID advent reinforcements, DPP Christmas fleet, PID Point, Praha 1 Christmas trees, CAMP advent calendar, "Město jako houba": seasonal, events or magazine pieces.
- Nádražní night closure for the Hřebík bridge (Praha 5): temporary disruption.
- Počernická tree removal (Praha 10): works notice on a project already under way.
- Praha 10 heritage grant call: annual borough subsidy call with no site.
- Praha 5 school priorities and the former staff reunion; Jane Jacobs lecture; cancelled solar lecture: not built-environment decisions, or events.
- Alšovo nábřeží lime felled: routine maintenance.
