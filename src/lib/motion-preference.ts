export const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

export function motionEnabled() {
  return !motionPreference.matches;
}
