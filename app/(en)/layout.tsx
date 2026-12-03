import { Akar, metadataAkar, viewportAkar } from "@/lib/akar";

export const metadata = metadataAkar("en");
export const viewport = viewportAkar;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Akar bahasa="en">{children}</Akar>;
}
