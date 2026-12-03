import { Akar, metadataAkar, viewportAkar } from "@/lib/akar";

export const metadata = metadataAkar("id");

export const viewport = viewportAkar;

/** Panel admin tetap berbahasa Indonesia dan punya layout akarnya sendiri. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Akar bahasa="id">{children}</Akar>;
}
