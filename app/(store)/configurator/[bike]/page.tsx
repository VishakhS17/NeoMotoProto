import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfiguratorPage } from "@/components/configurator/ConfiguratorPage";
import { BIKES, brandName, findBike } from "@/components/configurator/bikes/list";

type Props = { params: Promise<{ bike: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => BIKES.map((b) => ({ bike: b.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bike = findBike((await params).bike);
  return { title: bike ? `${brandName(bike.brand)} ${bike.name} configurator` : "Bike configurator" };
}

export default async function Page({ params }: Props) {
  const bike = findBike((await params).bike);
  if (!bike) notFound();
  return <ConfiguratorPage bike={bike} />;
}
