# Bike parts: realism list

Compared with the owner's photos through the same cameras (2026-12-25). Work from the top. The most visible gaps come first.
Weight is the share of the model before compression. The list started at 40 MB, 887,000 triangles and a 14.95 MB download.
After part 1 it is 35 MB, 802,000 triangles and 13.63 MB. After parts 2 to 5 it is still 13.63 MB (797,000 triangles). After parts 6 to 10 it is 13.87 MB (807,000 triangles); with the alloy wheels 13.80 MB (811,000); after parts 11 to 14 it is 11.69 MB (806,000); with the bolt-on options 13.55 MB (919,000). Measure it again with `cost.mjs`.
Budget: the download must not grow past 14 MB, so new detail is paid for by trimming parts that are heavier than they look.

| # | Part | What is off against the photos | Weight |
|---|------|--------------------------------|--------|
| 1 | Wheels, tyres, front brake | **Done 2026-12-25.** Real tread shapes front and rear, raised lettering, floating disc and carrier, new caliper | 5.2 MB (was 5.8) |
| 2 | Rear brake, swingarm, hub | **Done 2026-12-26.** New swingarm, axle, caliper, chain guard, brake fluid pot, hanger loops and passenger footrests; the melted scan pieces are gone | 1.1 MB |
| 3 | Engine left side | **Done 2026-12-26.** Deep polished covers with bolts sunk in scoops, round boss, gear lever, bolts on the casing | 2.1 MB |
| 4 | Engine right cover | **Done 2026-12-26.** True egg shape, clutch release column, sight glass, bolts, clearer lettering | 1.0 MB |
| 5 | Cylinder and head | **Done 2026-12-26.** 16 fins at the photographed spacing, taller rocker covers, intake covers leaning the right way | 1.8 MB |
| 6 | Oil cooler, horn, hoses | **Done 2026-12-26.** Right length and tilt, expanded-metal grille in a grey frame, ribbed hose guards, hex unions, ringed horn face | 0.6 MB |
| 7 | Rear shocks | **Done 2026-12-26.** Reservoirs were 5 cm too high; new top casting, neck, preload ring, chrome rod, spring that tightens at the ends | 1.0 MB |
| 8 | Exhaust | **Done 2026-12-26.** Thin seam and short flat-faced end cone instead of the chrome band, dark recess, step at the front | 0.8 MB |
| 9 | Seat and cowl | **Single seat done 2026-12-26.** Modelled pleats, seam loop and stitching replace the scan; bench trimmed. Cowl unchanged | not re-measured |
| 10 | Tail light, indicators, plate | **Light and indicators done 2026-12-26.** Ringed lens, fuller housing, black arm, domed indicators. Plate unchanged | 0.5 MB |
| 11 | Clocks and top yoke | **Done 2026-12-26.** Clear glass over both dials, lower ignition barrel, key in the lock, flat stem cap | small |
| 12 | Side panels, frame, footrests | **Done 2026-12-26.** All modelled: V tubes, rails, raised panels, key lock, engine plates, tail sheet, inner mudguard; badge redrawn. The last of the scan is gone | not re-measured |
| 13 | Fork and mudguard | **Done 2026-12-26.** Seal cups, axle clamps, small axle nuts, wheel cable with its wire clip, mudguard rivets and length | not re-measured |
| 14 | Tank and filler cap | **Done 2026-12-26.** Shut groove, crisp step and flat band along the bottom; only slightly lighter, because thinning it more made the reflections jagged. Cap unchanged | not re-measured |
| - | Headlights | Done | 2.9 MB |
| - | Handlebars, levers, mirrors | Done; could be trimmed | 4.3 MB |

Colours: Apex Grey, Slipstream Blue and 120th Anniversary wear a black engine and exhaust (`BLACKED` in `colours.ts`).
Apex Grey and Slipstream Blue also wear seven-spoke alloys (`alloy.py`): same tyres, discs and 18-inch rims, only the centre differs.
