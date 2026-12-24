import { Arsip, metadataArsip } from "@/components/halaman/Arsip";

export const revalidate = 600;
export const metadata = metadataArsip("id");

export default function Page() {
  return <Arsip bahasa="id" />;
}
