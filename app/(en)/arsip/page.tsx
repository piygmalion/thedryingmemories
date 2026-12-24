import { Arsip, metadataArsip } from "@/components/halaman/Arsip";

export const revalidate = 600;
export const metadata = metadataArsip("en");

export default function Page() {
  return <Arsip bahasa="en" />;
}
