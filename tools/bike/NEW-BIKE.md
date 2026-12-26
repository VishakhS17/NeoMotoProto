# Adding a new bike to the configurator

Everything we learned on the Continental GT 650, in the order it should happen. Facts for each bike are in `BIKES.md`, and a filled-in
Meshy prompt for each is in `meshy/`.

## How to use it

1. Make the folder `C:\Users\visha\Downloads\Reference\<Bike name>\` and fill it using the photo list below.
2. Run `meshy/<bike>.md` through Meshy with nine photos. Put the `.glb` in the same folder.
3. Start a fresh Claude session in this project and paste this, with the two blanks filled in:

```text
Build the {{BIKE}} for the configurator. Follow tools/bike/NEW-BIKE.md from phase 1 to phase 8, using its fact sheet in
tools/bike/BIKES.md. The photos and the Meshy model are in C:\Users\visha\Downloads\Reference\{{FOLDER}}.
The GT 650 is the quality bar. After each phase, show me one sheet with my photo beside our model, commit, and carry on
unless I stop you. List anything you had to guess. Do not push to the live site until I say "ship it".
```

To do one part only: "Do phase 5 for the {{BIKE}}, following tools/bike/NEW-BIKE.md."

## Photos to collect

The GT took many rounds because the right photo came late. In order of how much each one helped:

| What | Why |
|---|---|
| 4 to 6 factory studio shots of the stock bike: both sides, front and rear three-quarter | The cameras can be worked out from them, so positions can be measured instead of guessed |
| Straight side view, left and right, from far away | Sets every proportion |
| 3 to 5 photos of each paint colour, both sides and the tank from above | Stripes and badges differ from side to side |
| Close-ups: headlight, dials, handlebar from the rider's seat, engine left and right, brakes, tail, seat from above | Small parts cannot be read from whole-bike photos |
| Each accessory twice: alone on white, and fitted to **this** bike from the front, the side and three-quarter | Shape comes from the first, fit from the second. The crash guard, sump guard, seat and flyscreen were each redone for lack of this |
| Lights on: low beam, high beam, dials lit, tail light, brake light | Otherwise the lit look is a guess |
| Logos as flat, clean artwork | Traced artwork is sharp, artwork read off a photo is not |

Name each file for what it shows. Say which photos show a different model, year or an aftermarket part.

## Phase 0: where a bike plugs in (done 2026-12-26)

The configurator holds many bikes. Every Royal Enfield and KTM on sale in India is already in the picker and has its own page,
`/configurator/<id>`, which says "3D model coming soon" until the model exists. To switch one on:

1. Add `components/configurator/bikes/<id>/options.ts` (cards, colours, factory wheels) and `model.ts` (file, node names, camera views,
   lamp positions, floor). Copy the GT's folder as a start. The shapes are in `bikes/types.ts`.
2. Give it its own `colours.ts` and `colour-options.ts`: paint schemes and badges are per bike.
3. Add one line to `STUDIOS` in `BikeStudio.tsx`, and add the bike to `READY` in `bikes/list.ts`.
   `preview` shows a raw scan early, as the 390 Duke did at first: leave a list empty in `options.ts` and its card stays away.
4. Put pictures in `public/configurator/<id>/` and build scripts in `tools/bike/<id>/`. The GT's stay where they are.

Still tied to the GT, to loosen when the next bike needs it: the silver spokes, crash guard and sump guard are found by the GT's node names in `scene.ts`; the light pools on the ground in `lights.ts` are
placed for the GT's length; and `scripts/qa-d7.mjs` tests the GT's options only.

Check the picker's list against the makers' India sites now and then: it was read on 26 December 2026.

## Phase 1: look before building

- View every photo. Sort them into stock, other variant, other model, accessory. Write down what is unclear.
- Confirm the fact sheet: wheelbase, wheel and tyre sizes, variant, colours on sale in India. Correct it if the photos disagree.
- Decide what can be reused from a finished bike (see `BIKES.md`), and check it really is the same part in the photos.

## Phase 2: proportions

- Use the GT 650's scale for every bike, so parts can be shared: in Blender the bike faces -x, its right side is +y, z is up, and 1 unit is
  1.03 m. The distance between the wheel centres is then the wheelbase in mm divided by 1030.
- Work out the cameras of the studio photos (`cameras.py`), then compare photo and model through the same camera on a measuring grid.
- The Meshy model gives the overall shape, the tank and the seat outline. Expect to model everything else again: its engine, spokes,
  controls, lamps and lettering come out melted.
- Fix proportions before any detail. Bars, dials, headlight and tail are where the GT was wrong.

## Phase 3: parts, most visible first

**Never ship smoothed scan surfaces.** On the 390 Duke they looked melted from every side, and no amount of smoothing helped. Use the
scan as a ruler only: read corner points off a grid, then build each panel as flat faces with narrow rounded folds, real gaps and
bolts. `tools/bike/390-duke/facet.py` has the tools (`Facets`, `cage`, `drape`, `skin_`). Delete the scan as the last modelling step.

Paint surface, wheels and tyres, front brake, headlight, engine both sides, cylinder and head, exhaust, handlebar and controls, dials, seat,
tail, rear suspension and brake, cooler or radiator, frame and side panels, fork and mudguards, fasteners.

For each part: crop the photos, measure, model, render from the photo's own angle, put them side by side, fix, move on.

- Model real shapes, not texture tricks. Use smooth sections, true round bends and shapes that continue behind what covers them.
- Paint must be one smooth surface. Any ripple shows as a wobble in the reflections.
- **Walk round it for gaps before showing anyone.** `tools/bike/390-duke/gaps.py` paints daylight pink and the hollow back of every panel
  green, from above, level and below on both sides. Pink where the photos show a part means a part is missing (on the Duke: frame spars by
  the headstock, the tyre hugger). Green means a panel needs a back: `fill.py`. Compare left with right.
- **Check every rebuilt part side-on, from behind and from below too**, on the ruler, not only from the front.
- **Never plug a gap with a box.** Find out what the real part is, then read its outline off the side photos. `ruler.py` puts them on a grid
  in model units, `mine.py` and `rulcmp.py` put our bike beside them on the same grid. Where the photos show daylight, leave daylight.
- Check every hose, pipe, cable and tube at **both** ends. Nothing may stop in mid-air.
- Something coloured on chrome or glass may be a reflection. Find it in two photos from different angles before modelling it.
- When something is meant to be flush, tight or level, measure it and print the number. Do not judge it from one angle.
- When a shape is called off, compare the outline first, then the seams, then the texture.

## Phase 4: colours

- Every colour sold in India, named as the maker names it. Read tank, side panel, mudguard, wheels, engine, exhaust, badges and seat for each.
- Paint schemes go in the shader and the data file, not in new models. Each colour starts on its factory wheels until the visitor picks.
- Parts that belong to one edition only are offered on that colour only, and a check proves it.

## Phase 5: options and accessories

Cards in this order, leaving out what does not apply: Exterior colours, Wheels, Seat, Headlight, Mirrors, Windshield, Protection, Lights,
Parts shown, View. Only parts that exist for this bike. One choice per card, except Protection, which can take a crash guard and a sump guard.

- Fit each accessory to this bike by measuring its gaps on both sides. The two sides of an engine are not the same width.
- Name the plain version simply ("Crash guard") and add the finish to the others ("Crash guard, black").
- Every option gets a picture rendered from our own model.

## Phase 6: lights and night

- Keep the material names listed in `README.md`, or the lights will not find them.
- Low and high beam, tail, number plate, dials and indicators. LED is cool white. Halogen is warmer and dimmer.
- Light only the parts that light up on this bike: some have the tail light inside the indicators, some have a daytime light, some a colour screen.
- Night darkens the 3D picture only. The page stays light.

## Phase 7: weight and speed

- At most 15 MB a bike, and no slower by day than the GT 650. Pay for new detail by thinning parts that are heavier than they look.
- Lights that are off must cost nothing.

## Phase 8: prove it

- Compare from at least six photo angles, by day and at night, and in every colour. Look at each picture before calling it done.
- Zoom in as a visitor would: seat, dials, headlight, engine, both sides of the tank.
- Run `node scripts/qa-d7.mjs`, the type check, the linter and the production build. When a check fails, find out why. Do not just run it again.
- Test at 360, 768 and 1440 px, with a pinch on the phone size.
- Update `PROGRESS.md`, this bike's parts list and `BIKES.md`. Commit. Say what was estimated and which photo would settle it.

## Working rules

- `CLAUDE.md` applies: work only in this folder, no secrets, light theme, plain words, short reports.
- Keep the build files in `reference/3d/<id>-build/`, never only in a temporary folder. The GT's are in `reference/3d/gt650-build/`.
- Speed: render only the part in question, at low samples, and run lint and renders side by side. Full builds only when a shape changed.
  Never skip the checks to save time.
- Keep the previous version of a script before a big change, so a step back is one copy away.
- Pushing to `main` puts it live. Wait for "ship it".
