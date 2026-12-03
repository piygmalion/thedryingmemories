import { Beranda, metadataBeranda } from "@/components/halaman/Beranda";

export const revalidate = 600;
export const metadata = metadataBeranda("en");

export default function Page() {
  return <Beranda bahasa="en" />;
}
