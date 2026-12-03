import { Kirim, metadataKirim } from "@/components/halaman/Kirim";

export const revalidate = 600;
export const metadata = metadataKirim("id");

export default function Page() {
  return <Kirim bahasa="id" />;
}
