/** The words of a text, without those that say nothing and without the endings that only change the number. */
export const wordsOf = (text: string): string[] =>
  (text.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? [])
    .filter((word) => !COMMON.has(word))
    .map((word) => (word.length > 4 ? word.replace(/(es|s)$/, '') : word));

const COMMON = new Set(
  (
    'the and for are you your can may how what when where who why does with from that this there have has not but ' +
    'will is of to in on at it we do my me be an or if by as us our any all'
  ).split(' '),
);
