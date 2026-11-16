/** Match Spanish text regardless of accents, case, or surrounding spaces. */
export function normalizeSearch(value) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es').trim();
}
