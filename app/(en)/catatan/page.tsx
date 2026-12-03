import { CatatanDaftar, metadataCatatanDaftar, type PropsDaftar } from "@/components/halaman/CatatanDaftar";

export const revalidate = 600;
export const metadata = metadataCatatanDaftar("en");

export default function Page(p: PropsDaftar) {
  return <CatatanDaftar bahasa="en" {...p} />;
}
