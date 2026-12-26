import type { Metadata } from "next";
import { ConfiguratorPage } from "@/components/configurator/ConfiguratorPage";
import { DEFAULT_BIKE, findBike } from "@/components/configurator/bikes/list";

export const metadata: Metadata = { title: "Bike configurator" };

export default function Page() {
  return <ConfiguratorPage bike={findBike(DEFAULT_BIKE)!} />;
}
