/** Ikon dari sprite /assets/icons/sprite.svg */
export function Ikon({ nama, ukuran = 18 }: { nama: string; ukuran?: number }) {
  return (
    <svg aria-hidden="true" width={ukuran} height={ukuran}>
      <use href={`/assets/icons/sprite.svg#${nama}`} />
    </svg>
  );
}
