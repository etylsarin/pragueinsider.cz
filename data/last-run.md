# Scan log — 2026-12-16

Scanned `2026-12-16T06:06:00.537Z`, window 21 days.

## Sources

- ✓ **praha.camp (CAMP)** — 2 new of 40 (0 off-topic, 0 covered, 38 outside window)
- ✓ **IPR Praha** — 0 new of 24 (0 off-topic, 0 covered, 24 outside window)
- ✓ **Dopravní podnik hl. m. Prahy** — 3 new of 10 (0 off-topic, 1 covered, 6 outside window)
- ✓ **PID / ROPID** — 4 new of 10 (6 off-topic, 0 covered, 0 outside window)
- ✓ **Klub Za starou Prahu** — 1 new of 10 (0 off-topic, 0 covered, 9 outside window)
- ✗ **archiweb.cz** — HTTP 429
- ✓ **Stavba** — 9 new of 20 (0 off-topic, 0 covered, 11 outside window)
- ✓ **ArchDaily** — 1 new of 18 (0 off-topic, 0 covered, 17 outside window)
- ✓ **Dezeen** — 0 new of 40 (0 off-topic, 0 covered, 40 outside window)
- ✓ **Zdopravy.cz** — 5 new of 40 (35 off-topic, 0 covered, 0 outside window)
- ✓ **ČT24 — Praha** — 0 new of 10 (10 off-topic, 0 covered, 0 outside window)
- ✓ **iROZHLAS** — 0 new of 40 (40 off-topic, 0 covered, 0 outside window)
- ✓ **Prague Morning** — 5 new of 10 (5 off-topic, 0 covered, 0 outside window)
- ✓ **Expats.cz** — 0 new of 25 (25 off-topic, 0 covered, 0 outside window)
- ✓ **Městské části** — 8 new of 35 (27 off-topic, 0 covered, 0 outside window)
- ✓ **Prague City Tourism** — 0 new of 10 (2 off-topic, 0 covered, 8 outside window)

## Candidates — 38 in 37 clusters

1. `39` architecture — Praha hledá architekty pro konverzi Nákladového nádraží Žižkov
2. `37` development — Nová městská čtvrť na místě letňanské Avie
3. `36` transport — Masarykovo nádraží má nové nástupiště, výstavba platformy pokračuje
4. `32` development — Cihla ve dvou směrech: bytový dům v Nové Waltrovce
5. `30` architecture — Libeň mezi ulicí a dvorem
6. `28` transport — Travel in Prague: Metro, Tram, and Bus Schedules for Christmas and NYE
7. `27` architecture — Secesní byt na nábřeží
8. `26` architecture — Výstavba ZŠ na Smíchově má podle magistrátu začít příští rok
9. `24` transport — Betlémské světlo dorazí také do Prahy 5
10. `23` transport — Praha 5 vítá miliony na přípravu Radlické radiály
11. `23` transport — Nečekaná komplikace kvůli ETCS v Praze. Z Malešic do Vršovic musí oklikou přes Krč
12. `22` transport — Změny jízdních řádů vlaků PID od 13. 12. 2026
13. `21` transport — Historické tramvaje DPP rozvezou v sobotu Betlémské světlo po Praze
14. `21` transport — Pod stromeček knihu o Sedmičce
15. `21` architecture — ARCHIP jako první česká škola získal akreditaci RIBA
16. `20` architecture — Pražský hrad v novém grafickém řádu
17. `19` architecture — Jaroslav Čermák. Mýty evropské reality
18. `18` transport — 2. zasedání Zastupitelstva městské části Praha 1
19. `16` transport — Praha se dohodla s ŘSD na velké směně pozemků na několika částech Pražského okruhu
20. `16` architecture — Wardrobe House / ŠÉPKA ARCHITEKTI
21. `14` transport — DPP a odborové organizace podepsaly novou kolektivní smlouvu
22. `14` public-space — Former Showpark Premises at Holešovice to Become Cultural and Sports Hub
23. `13` transport — Boj projektantů o čtvrtou kolej v Praze. V soutěži jsou čtyři nabídky, cena spadla o více než třetinu
24. `13` transport — Lítačka nově odemkne i elektrokola. Praha podpoří dostupnost sdílených kol mimo centrum
25. `13` transport — Vánoce na Sedmičce: praktický průvodce svátky 2026/2027
26. `13` transport — Mobilní informační centrum PID Point: Jízdní řády na prosinec a leden
27. `13` transport — Rostoucí počty srážek chodců s tramvajemi - adventní výzva k obezřetnosti a dodržování bezpečných pravidel
28. `13` public-space — Vánoční trhy versus veřejný prostor: Komu patří pražská náměstí v adventu?
29. `11` transport — Pražský dopravní podnik zveřejnil, o kolik od ledna zvýší mzdy. Překonávají průměr metropole
30. `11` transport — Kontrolní auta opět vyjíždějí. Praha po kyberútoku obnovila systém zón placeného parkování
31. `10` planning — Prague’s Foreign Population Could Reach 880,000 Within 25 Years
32. `9` architecture — Escape to the Hills: Bella View Offers Cabin Retreats 45 Minutes from Prague
33. `9` transport — New Platform Opens at Prague’s Masaryk Railway Station for Kladno Trains
34. `9` transport — Odstávka systémů zón placeného stání z důvodu kybernetického útoku
35. `9` transport — Parkování v zónách placeného stání po dobu vánočních svátků a prázdnin
36. `9` development — Jak chutná, voní a svítí advent ve městě? Objevte ho s kalendářem CAMPu
37. `6` development — ZRUŠENÍ PŘEDNÁŠKY SOLÁRNÍ EXPERIMENTY


## Decisions

Wrote 2, released 2 (the same two; the queue was empty before and is empty after). Lead: Masaryk station. Validation and build green (184 posts).

**Sources:** **archiweb.cz still HTTP 429, fifteenth logged run in a row** (since at least 25 Nov). This is rate-limiting, not broken markup, and a human needs to look at the adapter or how often it fetches. Every other source returned normally. **There is no run log for 12–15 Dec**: the last commit before this one is the 11 Dec scan, so four mornings either did not run or did not push. Worth checking the routine's run history.

Wrote:
- `smichov-city-school-construction-tender` (development): the city assembly agreed on 10 Dec to tender construction of ZŠ Smíchov City, which is to be built from 2027 to 2029. This is the first commitment to a contractor. Prague 5's December release puts the cost at ~1.44 bn CZK, while its September release said ~1.16 bn. The article reports both figures and does not try to reconcile them. Single outlet (two Praha 5 releases).
- `masaryk-station-new-platform-completion-2028` (transport, the day's one): a new permanent platform at track 9 opened 13 Dec, and Stavba reports completion has moved from end-2027 (SŽ, May 2026) to end-2028. The 2028 date rests on Stavba alone, and SŽ is not quoted. The outlets disagree slightly: Prague Morning says the two-sided "Spanish" boarding comes in summer 2027, while Stavba describes it without a date. The article reports both.

Skipped:
- Lítačka e-bikes: on 15 Dec the city council chose Rekola, nextbike and Lime, and Lime adds e-bikes (PID). This clears the bar, but the one-transport-a-day limit was taken by Masaryk. Strong candidate for tomorrow.
- Prague–ŘSD land swap on the D0 ring road (Zdopravy 311799, read in full): the council approved a land-exchange contract for sections 511, 510 and 515. It is a real decision but administrative, it lost to Masaryk under the transport limit, and it can return tomorrow.
- Fourth track design tender (Zdopravy): four bids have been opened but nothing is awarded yet. Write it at award.
- Radlická radiála 450 m CZK (Praha 5): a 2027 budget line welcomed by the district. The radial was covered 9 Dec, and the budget itself would be the story.
- ETCS Malešice–Vršovice detour (Zdopravy): a routing dispute between SŽ and freight operators. This is operator business and not a lasting change to the city.
- DPP collective agreement and wage rise (DPP, Zdopravy): operator labour relations.
- Parking-zone cyberattack outage and restoration (Zdopravy, Praha 10): incident.
- PID train and bus timetable changes from 13 Dec: annual timetable change, minor.
- Showpark hall at Holešovická tržnice to cultural tenants (Prague Morning): a tenancy allocation after an open call. It is local and not a lasting change to the built fabric.
- Foreign population projection to 2050 (Prague Morning): demographic analysis, not a decision.
- Christmas/NYE transport, Betlém light (DPP, Praha 5), Praha 7 book and holiday guide, PID Point, Praha 10 holiday parking, CAMP advent, Vánoční trhy opinion piece: seasonal.
- DPP pedestrian-collision appeal: safety campaign.
- Praha 1 assembly session notice: event notice.
- Jaroslav Čermák exhibition design, cancelled solar lecture (Za starou Prahu), Bella View cabins (outside Prague): events and promotion.
- Carried over with no new decision: Žižkov freight station competition (published 2 Dec); Avia City (progress note); Libeň block at Elsnicovo náměstí (private competition, single trade source); Nová Waltrovka F10, Masarykovo nábřeží flat, Wardrobe House, Prague Castle signage (finished private work, interiors, wayfinding); ARCHIP RIBA accreditation (institution about itself).
