import { CatatanArtikel, metadataArtikel, paramsArtikel, type PropsArtikel } from "@/components/halaman/CatatanArtikel";

export const revalidate = 600;
export const generateStaticParams = paramsArtikel;
export const generateMetadata = (p: PropsArtikel) => metadataArtikel("en", p);

export default function Page(p: PropsArtikel) {
  return <CatatanArtikel bahasa="en" {...p} />;
}
