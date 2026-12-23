import type { Metadata } from "next";
import HostTokenExchange from "./HostTokenExchange";

export const instant = false;

export const metadata: Metadata = {
  title: "Memasukkan Akses Tuan Rumah",
  robots: { index: false, follow: false },
};

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <HostTokenExchange slug={slug} />;
}
