
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { RequestStatus } from "../../types/requests";
import { Track } from "../playlists/types";

import { PlayerState } from "./types";

interface PlayTrackFromQueuePayload {
    track: Track;
    queue: Track[];
    currentIndex: number;
}

const initialState: PlayerState = {
    currentTrack: null,
    isPlaying: false,
    positionMs: 0,
    durationMs: 0,

    queue: [],
    currentIndex: -1,

    volume: 50,
    deviceId: null,
    status: RequestStatus.IDLE,
    error: undefined
};

const playerSlice = createSlice({
    name: "player",
    initialState,
    reducers: {
        // Initialization
        initializePlayer: (state) => {
            state.status = RequestStatus.PENDING;
            state.error = undefined;
        },

        playerReady: (state, action: PayloadAction<string>) => {
            state.deviceId = action.payload;
            state.status = RequestStatus.SUCCESS;
            state.error = undefined;
        },

        playerFailed: (state, action: PayloadAction<string>) => {
            state.status = RequestStatus.ERROR;
            state.error = action.payload;
        },

        playTrack: (state, _action: PayloadAction<Track>) => {
            state.error = undefined;
        },

        playTrackFromQueue: (
            state,
            action: PayloadAction<PlayTrackFromQueuePayload>
        ) => {
            const { track, queue, currentIndex } = action.payload;

            if (
                currentIndex < 0 ||
                currentIndex >= queue.length ||
                queue[currentIndex]?.uri !== track.uri
            ) {
                return;
            }

            state.queue = queue;
            state.currentIndex = currentIndex;
            state.error = undefined;
        },

        pausePlayback: (state) => {
            state.error = undefined;
        },

        resumePlayback: (state) => {
            state.error = undefined;
        },

        playNextTrack: (state) => {
            state.error = undefined;
        },

        playPreviousTrack: (state) => {
            state.error = undefined;
        },

        seekToPosition: (state, _action: PayloadAction<number>) => {
            state.error = undefined;
        },

        changeVolume: (state, action: PayloadAction<number>) => {
            state.volume = Math.max(0, Math.min(100, action.payload));
        },

        playbackStateChanged: (
            state,
            action: PayloadAction<{
                currentTrack: Track | null;
                isPlaying: boolean;
                positionMs: number;
                durationMs: number;
            }>
        ) => {
            state.currentTrack = action.payload.currentTrack;
            state.isPlaying = action.payload.isPlaying;
            state.positionMs = action.payload.positionMs;
            state.durationMs = action.payload.durationMs;
        },

        positionChanged: (state, action: PayloadAction<number>) => {
            state.positionMs = Math.max(0, action.payload);
        },

        clearPlayerError: (state) => {
            state.error = undefined;
        },

        playbackCommandFailed: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
        },

        playerNotReady: (state) => {
            state.deviceId = null;
            state.isPlaying = false;
        },
        setQueueIndex: (state, action: PayloadAction<number>) => {
            if (
                action.payload >= 0 &&
                action.payload < state.queue.length
            ) {
                state.currentIndex = action.payload;
                state.error = undefined;
            }
        },
    }
});

export const {
    initializePlayer,
    playerReady,
    playerFailed,
    playTrack,
    playTrackFromQueue,
    pausePlayback,
    resumePlayback,
    playNextTrack,
    playPreviousTrack,
    seekToPosition,
    changeVolume,
    playbackStateChanged,
    positionChanged,
    clearPlayerError,
    playbackCommandFailed,
    playerNotReady,
    setQueueIndex
} = playerSlice.actions;

export default playerSlice.reducer;
