const SOUND_FILES = {
  pageTurn: "/sounds/page-turn.mp3",
  click: "/sounds/click.mp3",
  check: "/sounds/check.mp3",
  bell: "/sounds/bell.mp3",
} as const;

export type SoundName = keyof typeof SOUND_FILES;

const STORAGE_KEY = "momentum_sound_enabled";
const cache = new Map<SoundName, HTMLAudioElement>();

export function isSoundEnabled(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== "off";
}

export function setSoundEnabled(enabled: boolean): void {
  localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
}

export function playSound(name: SoundName): void {
  if (!isSoundEnabled()) return;

  let audio = cache.get(name);
  if (!audio) {
    audio = new Audio(SOUND_FILES[name]);
    audio.volume = 0.4;
    cache.set(name, audio);
  }
  audio.currentTime = 0;
  // Swallow errors: missing file, browser autoplay policy, etc. — sound is
  // a nice-to-have, never worth surfacing as a user-facing failure.
  void audio.play().catch(() => {});
}
