import type { Metadata } from "next";
import { BikeStudio } from "@/components/configurator/BikeStudio";

export const metadata: Metadata = { title: "Bike configurator" };

export default function ConfiguratorPage() {
  return <BikeStudio />;
}
