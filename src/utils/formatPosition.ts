export const POSITION_DIVISOR_RULES: readonly [number, string][] = [
  [3, 'foo'],
  [4, 'baz'],
  [5, 'bar'],
  [7, 'jazz'],
  [9, 'huzz'],
]

/**
 * Formats a pawn square index using ordered divisibility rules.
 * Concatenates matching labels (e.g. 15 -> "foobar", 9 -> "foohuzz"),
 * or returns the numeric index string when none divide evenly.
 */
export function formatPawnPosition(index: number): string {
  let result = ''
  for (const [divisor, label] of POSITION_DIVISOR_RULES) {
    if (index % divisor === 0) {
      result += label
    }
  }
  return result || String(index)
}
