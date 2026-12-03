import { PressKit, metadataPressKit } from "@/components/halaman/PressKit";

export const revalidate = 600;
export const metadata = metadataPressKit("en");

export default function Page() {
  return <PressKit bahasa="en" />;
}
