import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { SoundPackId } from '@/config/cosmetics';

export type SoundEffect = 'tap' | 'place_x' | 'place_o' | 'fade' | 'win' | 'draw' | 'unlock';

/* eslint-disable @typescript-eslint/no-require-imports */
const PACK_SOURCES: Record<SoundPackId, Record<SoundEffect, number>> = {
  crystal: {
    tap: require('../../assets/sounds/crystal/tap.wav'),
    place_x: require('../../assets/sounds/crystal/place_x.wav'),
    place_o: require('../../assets/sounds/crystal/place_o.wav'),
    fade: require('../../assets/sounds/crystal/fade.wav'),
    win: require('../../assets/sounds/crystal/win.wav'),
    draw: require('../../assets/sounds/crystal/draw.wav'),
    unlock: require('../../assets/sounds/crystal/unlock.wav'),
  },
  synth: {
    tap: require('../../assets/sounds/synth/tap.wav'),
    place_x: require('../../assets/sounds/synth/place_x.wav'),
    place_o: require('../../assets/sounds/synth/place_o.wav'),
    fade: require('../../assets/sounds/synth/fade.wav'),
    win: require('../../assets/sounds/synth/win.wav'),
    draw: require('../../assets/sounds/synth/draw.wav'),
    unlock: require('../../assets/sounds/synth/unlock.wav'),
  },
  arcade: {
    tap: require('../../assets/sounds/arcade/tap.wav'),
    place_x: require('../../assets/sounds/arcade/place_x.wav'),
    place_o: require('../../assets/sounds/arcade/place_o.wav'),
    fade: require('../../assets/sounds/arcade/fade.wav'),
    win: require('../../assets/sounds/arcade/win.wav'),
    draw: require('../../assets/sounds/arcade/draw.wav'),
    unlock: require('../../assets/sounds/arcade/unlock.wav'),
  },
};
/* eslint-enable @typescript-eslint/no-require-imports */

class SoundManager {
  private enabled = true;
  private pack: SoundPackId = 'crystal';
  private players = new Map<string, AudioPlayer>();
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    try {
      await setAudioModeAsync({
        playsInSilentMode: false,
        shouldPlayInBackground: false,
      });
    } catch {
      // Safe no-op on web/unsupported environments
    }
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  setPack(pack: SoundPackId): void {
    this.pack = pack;
  }

  play(effect: SoundEffect): void {
    if (!this.enabled) return;
    try {
      const key = `${this.pack}:${effect}`;
      let player = this.players.get(key);
      if (!player) {
        const source = PACK_SOURCES[this.pack][effect];
        player = createAudioPlayer(source);
        player.volume = effect === 'tap' ? 0.45 : effect === 'fade' ? 0.55 : 0.72;
        this.players.set(key, player);
      }
      player.seekTo(0).catch(() => undefined);
      player.play();
    } catch {
      // Never crash gameplay because of audio hardware quirks
    }
  }

  dispose(): void {
    for (const player of this.players.values()) {
      try {
        player.remove();
      } catch {
        // ignore
      }
    }
    this.players.clear();
  }
}

export const soundManager = new SoundManager();
