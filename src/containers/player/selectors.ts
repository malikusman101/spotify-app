
import { RootState } from "../../store/store";

export const selectPlayer = (state: RootState) => state.player;

export const selectCurrentTrack = (state: RootState) =>
    state.player.currentTrack;

export const selectIsPlaying = (state: RootState) =>
    state.player.isPlaying;

export const selectPositionMs = (state: RootState) =>
    state.player.positionMs;

export const selectDurationMs = (state: RootState) =>
    state.player.durationMs;

export const selectVolume = (state: RootState) =>
    state.player.volume;

export const selectPlayerDeviceId = (state: RootState) =>
    state.player.deviceId;

export const selectPlayerStatus = (state: RootState) =>
    state.player.status;

export const selectPlayerError = (state: RootState) =>
    state.player.error;

export const selectPlaybackQueue = (state: RootState) =>
    state.player.queue;

export const selectCurrentQueueIndex = (state: RootState) =>
    state.player.currentIndex;