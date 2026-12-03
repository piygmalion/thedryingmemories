import { PressKit, metadataPressKit } from "@/components/halaman/PressKit";

export const revalidate = 600;
export const metadata = metadataPressKit("id");

export default function Page() {
  return <PressKit bahasa="id" />;
}
