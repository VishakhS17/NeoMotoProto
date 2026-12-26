# meshy_prompts.py: writes one ready-to-paste Meshy prompt per bike into tools/bike/meshy/, plus the blank template. Run from the repo root.
import re
T = """These {n} attached images show ONE single object from {n} different camera angles: a factory-stock {name} in {colour}. They are NOT {n} separate objects. Treat them as a complete multi-view reference set for ONE 360-degree 3D model. Use ONLY these attached images. Do not regenerate, redraw, replace or "improve" any of them.

IMAGE ORDER AND VIEWPOINTS
{views}

TASK
Generate ONE high-quality, fully textured 3D model of this exact bike, accurate from every angle. Use every image to resolve the geometry. Do not invent, redesign or simplify anything. If this text and the images disagree, the images are right.

WHAT MATTERS MOST, IN THIS ORDER
1. Overall proportions: wheelbase {wheelbase}, front wheel {front}, rear wheel {rear}, and the height of the tank, seat, bars and tail relative to the wheels.
2. Clean, smooth, symmetrical painted surfaces: {body}. Even curves, no ripples, dents or noise.
3. The outline and position of every other part.

BIKE DETAILS TO MATCH
{details}

REQUIREMENTS
- Complete, correct 360-degree geometry. Both sides, the front, the rear and the underside are modelled and match the references. Nothing flat, missing or smeared.
- Left and right match where the real bike is symmetrical. {single}
- Badges and lettering sharp and readable.
- PBR materials with correct roughness and metalness for paint, bare metal, plastic, rubber, seat cover and clear lenses.
- Neutral, even lighting. No reflections of the background and no shadows baked into the textures.
- Isolated object only: no rider, no stand, no ground, no shadow, no background.
- Sharp edges, clean surfaces, no holes, no floating fragments, no melted or blobby details.
- Upright, wheels level on the ground, bike facing the +Z direction, scale matching the real {name}.
"""
NINE = """Image 1: front-right three-quarter
Image 2: front-left three-quarter
Image 3: rear-left three-quarter
Image 4: rear-right three-quarter
Image 5: rear centre (straight from behind)
Image 6: right side profile (bike facing right)
Image 7: left side profile (bike facing left)
Image 8: front, slightly from the left
Image 9: front, slightly from the right"""
DUKE = """Image 1: right side profile (bike facing right)
Image 2: left side profile (bike facing left)
Image 3: front-left three-quarter
Image 4: rear-left three-quarter
Image 5: rear-right three-quarter, seen from above
Image 6: front-right three-quarter"""
B = {
"int-650": dict(name="Royal Enfield Interceptor INT 650", colour="glossy Canyon Red with spoked wheels", wheelbase="1398 mm", front="18 inch with a 100/90-18 tyre", rear="18 inch with a 130/70-18 tyre", body="the teardrop fuel tank and the side panels",
 details="""- Tank: rounded classic teardrop tank with a badge on each side and a round filler cap on top.
- Seat: one long, low, quilted bench seat for two, with a grab rail behind it.
- Handlebar: wide, raised, one-piece bar with a crossbar brace. Round mirrors on stems. Two round dials side by side.
- Front end: one round headlight, round amber indicators, upright fork with rubber gaiters, short front mudguard, one front brake disc.
- Engine: air and oil cooled parallel twin with finned cylinders, large rounded side covers, and an oil cooler in front.
- Exhaust: TWO long upswept silencers, one on each side, each with its own header pipe.
- Rear: TWO rear shocks with separate gas canisters, one each side, chain drive, rear mudguard with a tail light and number plate.
- Wheels: wire-spoke wheels with crisp thin spokes.""", single="Two silencers, two shocks, two mirrors, four indicators."),
"super-meteor-650": dict(name="Royal Enfield Super Meteor 650", colour="Astral Black", wheelbase="1500 mm", front="19 inch", rear="16 inch", body="the teardrop fuel tank, side panels and both mudguards",
 details="""- Stance: long, low cruiser with a low rider seat, feet-forward footrests and a wide pulled-back handlebar.
- Tank: teardrop tank with a badge on each side.
- Seat: scooped rider seat with a separate smaller passenger seat behind it.
- Front end: one round headlight, thick upside-down fork, round main dial with a smaller navigation dial beside it, round mirrors.
- Engine: air and oil cooled parallel twin with finned cylinders and large rounded side covers.
- Exhaust: TWO long, low silencers, one on each side, each with its own header pipe.
- Rear: TWO rear shocks, one each side, deep rear mudguard with a round tail light and round indicators.
- Wheels: cast alloy wheels, tall at the front and small and fat at the rear.""", single="Two silencers, two shocks, two mirrors, four indicators."),
"himalayan-450": dict(name="Royal Enfield Himalayan 450", colour="Kaza Brown", wheelbase="1510 mm", front="21 inch with a 90/90-21 tyre", rear="17 inch with a 140/80-17 tyre", body="the tall fuel tank and its side panels",
 details="""- Stance: tall adventure bike with long suspension and high ground clearance.
- Tank: tall, wide tank with metal racks along its sides.
- Front end: one round headlight, a small clear windscreen, upside-down fork, one round colour screen as the instrument, tall handlebar, hugging front mudguard.
- Engine: single cylinder, liquid cooled, with a radiator in front.
- Exhaust: ONE upswept silencer on one side only. Take the side from the images.
- Seat and tail: split seat, luggage rack at the rear, and rear lights as shown in the images.
- Rear: ONE central shock hidden behind the frame, chain drive.
- Wheels: large spoked front wheel, smaller spoked rear wheel, block-pattern tyres.""", single="There is only ONE silencer and ONE rear shock. Do not mirror them."),
"guerrilla-450": dict(name="Royal Enfield Guerrilla 450", colour="Playa Black", wheelbase="1440 mm", front="17 inch with a 120/70-17 tyre", rear="17 inch with a 160/60-17 tyre", body="the compact fuel tank and the tail panels",
 details="""- Stance: short, muscular roadster with fat tyres.
- Tank: compact sculpted tank with large graphics on the sides.
- Front end: one round headlight, one round instrument, upright fork with gaiters, wide handlebar, short front mudguard.
- Engine: single cylinder, liquid cooled, with a radiator and its side covers in front.
- Exhaust: ONE short upswept silencer on one side only. Take the side from the images.
- Seat and tail: one stepped seat, a short tail, and rear lights as shown in the images.
- Rear: ONE central shock, chain drive.
- Wheels: cast alloy wheels.""", single="There is only ONE silencer and ONE rear shock. Do not mirror them."),
"duke-390": dict(views=DUKE, name="KTM 390 Duke (third generation)", colour="Electronic Orange", wheelbase="1357 mm", front="17 inch with a 110/70-17 tyre", rear="17 inch with a 150/60-17 tyre", body="the sharp tank shrouds, tank and tail panels, with crisp creases between flat faces",
 details="""- Stance: compact, aggressive street bike with a high short tail and sharp, angular panels.
- Paint: orange tank and pointed tank shrouds with a dark red and black DUKE 390 graphic on each side. Black front mudguard, black tail and side panels with an orange stripe along the seat.
- Front end: angular split LED headlight in a black surround with bright strips at its edges, black upside-down fork with silver lower legs, tapered black handlebar, rectangular screen, angular mirrors on tall stems.
- Frame: exposed ORANGE tubular lattice frame.
- Engine: black single cylinder, liquid cooled. The bare metal exhaust pipe runs under the engine into a low black box on the right side, ahead of the rear wheel. No silencer beside the wheel.
- Seat and tail: two-piece black seat with a raised passenger pad, slim tail, long black hanger carrying the rear indicators and a red reflector.
- Rear: black curved cast swingarm, ONE shock with a WHITE spring, visible on the RIGHT side only. Chain on the left side.
- Wheels: ORANGE cast alloy wheels with thin spokes. One front brake disc and one smaller rear disc.""", single="There is only ONE rear shock and it sits off-centre. Do not mirror it."),
"rc-390": dict(name="KTM RC 390", colour="the orange factory scheme shown", wheelbase="1355 mm", front="17 inch with a 110/70-17 tyre", rear="17 inch with a 150/60-17 tyre", body="the full fairing, windscreen surround, tank cover and tail, with clean panel gaps and crisp graphics",
 details="""- Stance: small sports bike with a full fairing, low clip-on handlebars and a raised tail.
- Fairing: layered side panels with openings that show parts of the engine and frame. Keep every opening and panel gap.
- Front end: one wide LED headlight in the nose with lights at its edges, clear windscreen, mirrors on stalks fixed to the fairing, thick upside-down fork.
- Tank: tall tank with a cover and side cut-outs for the knees.
- Seat and tail: split seat, slim tail light, number plate hanger.
- Exhaust: ONE silencer on one side only. Take the side from the images.
- Rear: curved cast swingarm, ONE central shock.
- Wheels: thin-spoke cast alloy wheels in the colour shown.""", single="There is only ONE silencer and ONE rear shock. Do not mirror them."),
"adventure-390": dict(name="KTM 390 Adventure (2025 generation, standard version)", colour="the factory scheme shown", wheelbase="1470 mm", front="19 inch with a 100/90-19 tyre", rear="17 inch with a 130/80-17 tyre", body="the tall front fairing, tank panels and tail, with crisp creases between flat faces",
 details="""- Stance: tall rally-style adventure bike with an upright front, narrow waist and long suspension.
- Front end: tall upright face with stacked LED headlights and a clear windscreen above, thick upside-down fork, wide handlebar with hand guards if shown, upright colour screen.
- Tank: tall tank with flat side panels and KTM graphics.
- Frame: tubular lattice frame.
- Engine: single cylinder, liquid cooled, with a guard under it if shown.
- Seat and tail: long, fairly flat seat, small rack or grab handles, slim tail light, number plate hanger.
- Exhaust and rear shock: ONE of each. Take their positions from the images.
- Wheels: cast alloy wheels, larger at the front.""", single="There is only ONE silencer and ONE rear shock. Do not mirror them."),
}
HEAD = "# Meshy prompt: {t}\n\nCheck the colour and the details against your photos before pasting. Use photos of one stock bike in one colour, with no accessories.\n\n```text\n{p}```\n"
for v in B.values(): v.setdefault("views", NINE); v.setdefault("n", len(v["views"].splitlines()))
for k, v in B.items(): open(f"tools/bike/meshy/{k}.md", "w", encoding="utf8", newline="\n").write(HEAD.format(t=v["name"], p=T.format(**v)))
blank = dict(views="{{ONE LINE PER IMAGE, IN UPLOAD ORDER}}", n="{{NUMBER}}") | {k: "{{" + n + "}}" for k, n in dict(name="MAKE AND MODEL", colour="COLOUR AND FINISH", wheelbase="WHEELBASE", front="FRONT WHEEL AND TYRE", rear="REAR WHEEL AND TYRE", body="PAINTED PARTS", details="ONE LINE EACH: tank, seat and tail, handlebar and dials, front end, frame, engine, exhaust, rear suspension, wheels. Say how many of each and only what the photos show.", single="WHICH PARTS EXIST ONLY ONCE, OR THE PAIRS THAT MUST MATCH").items()}
open("tools/bike/meshy/TEMPLATE.md", "w", encoding="utf8", newline="\n").write(HEAD.format(t="blank template", p=T.format(**blank)))
print({k: len(T.format(**v)) for k, v in B.items()})
