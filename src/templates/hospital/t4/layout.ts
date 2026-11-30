/** Columns (large screens) and whether the first department card spans 2×2, so the bento grid has no gaps. */
export function bentoLayout(n: number): { cols: 2 | 3 | 4; big: boolean } {
  const options: { cols: 2 | 3 | 4; big: boolean }[] = [
    { cols: 4, big: true },
    { cols: 3, big: true },
    { cols: 4, big: false },
    { cols: 3, big: false },
    { cols: 2, big: true },
    { cols: 2, big: false },
  ];
  const cells = (o: { big: boolean }) => n + (o.big ? 3 : 0);
  return options.find((o) => n >= (o.big ? 4 : 1) && cells(o) % o.cols === 0) ?? { cols: 3, big: n >= 4 };
}
