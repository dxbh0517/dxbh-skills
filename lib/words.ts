const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

/** "Seven" for 7; digits past twelve. */
export function countWord(n: number): string {
  return WORDS[n] ?? String(n);
}
