export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

export function platesPerSide(target: number, bar: number) {
  const plates: number[] = [];
  let left = (target - bar) / 2;
  for (const plate of PLATES) {
    while (left >= plate - 1e-9) {
      plates.push(plate);
      left -= plate;
    }
  }
  return { plates, remainder: Math.max(0, Math.round(left * 2 * 100) / 100) };
}
