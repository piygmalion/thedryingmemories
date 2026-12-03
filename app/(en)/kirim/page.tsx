import { Kirim, metadataKirim } from "@/components/halaman/Kirim";

export const revalidate = 600;
export const metadata = metadataKirim("en");

export default function Page() {
  return <Kirim bahasa="en" />;
}
