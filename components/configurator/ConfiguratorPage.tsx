import Link from "next/link";
import { BikePicker } from "./BikePicker";
import { BikeStudio } from "./BikeStudio";
import { BIKES, DEFAULT_BIKE, bikeHref, brandName, type Bike } from "./bikes/list";

/** One bike: its name, the bike picker, and either its 3D studio or a note that the model is not made yet. */
export function ConfiguratorPage({ bike }: { bike: Bike }) {
  const fullName = `${brandName(bike.brand)} ${bike.name}`;
  const showcase = BIKES.find((b) => b.id === DEFAULT_BIKE)!;
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 md:px-6 lg:px-8">
      <p className="eyebrow">Configurator</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className="text-sm text-ink-2">{brandName(bike.brand)}</p>
          <h1 className="text-2xl sm:text-3xl">{bike.name}</h1>
        </div>
        <BikePicker bikeId={bike.id} />
      </div>
      {bike.ready ? (
        <BikeStudio key={bike.id} bikeId={bike.id} name={fullName} />
      ) : (
        <div data-coming-soon className="relative mt-6 grid min-h-[340px] place-items-center overflow-hidden rounded-xl border border-line bg-sunken p-6 text-center">
          <div aria-hidden className="bg-tech-grid absolute inset-0" />
          <div className="relative max-w-md">
            <h2 className="text-xl">3D model coming soon</h2>
            <p className="mt-2 text-ink-2">
              The {bike.name} is not in the configurator yet. Try the {showcase.name}, or pick another bike.
            </p>
            <Link
              href={bikeHref(showcase)}
              className="font-tech mt-5 inline-flex min-h-11 items-center rounded-lg border border-ink bg-ink px-5 text-sm font-semibold text-white"
            >
              Open the {showcase.name}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
