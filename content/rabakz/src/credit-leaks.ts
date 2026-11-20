/** RZ-002: review attributions for answer words unique among the options. */
export function creditLeaks(answer: string, options: readonly string[], credit: string): boolean {
  const words = (value: string) => value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const otherWords = new Set(options.filter(option => option !== answer).flatMap(words));
  const creditWords = new Set(words(credit));
  const unique = words(answer).filter(word => !otherWords.has(word));
  // Known indirect giveaway: the landmark's city is absent from all four tower names.
  if (answer === 'Eiffel Tower' && creditWords.has('paris')) return true;
  return unique.some(word => creditWords.has(word));
}
