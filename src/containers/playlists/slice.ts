
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ErrorPayload, RequestStatus } from "../../types/requests";
import { Playlist, Track } from "./types";

interface PlaylistsState {
    items: Playlist[];
    status: RequestStatus;
    error?: string;
    selectedPlaylistId: string | null;


    tracks: Track[];
    tracksStatus: RequestStatus;
    tracksError?: string;

    removeTrackStatus: RequestStatus;
    removeTrackError?: string;
}

const initialState: PlaylistsState = {
    items: [],
    status: RequestStatus.IDLE,
    selectedPlaylistId: null,


    tracks: [],
    tracksStatus: RequestStatus.IDLE,
    tracksError: undefined,

    removeTrackStatus: RequestStatus.IDLE,
    removeTrackError: undefined
};

const playlistsSlice = createSlice({
    name: "playlists",
    initialState,
    reducers: {
        fetchPlaylists: (state) => {
            state.status = RequestStatus.PENDING;
            state.error = undefined;
        },

        fetchPlaylistsSuccess: (state, action: PayloadAction<Playlist[]>) => {
            state.status = RequestStatus.SUCCESS;
            state.items = action.payload;
            state.error = undefined;

            // if the selected playlist disappears, also clear its tracks.
            if (
                state.selectedPlaylistId &&
                !state.items.some(
                    (playlist) => playlist.id === state.selectedPlaylistId
                )
            ) {
                state.selectedPlaylistId = null;
                state.tracks = [];
                state.tracksStatus = RequestStatus.IDLE;
                state.tracksError = undefined;
            }
        },

        fetchPlaylistsFailed: (state, action: PayloadAction<ErrorPayload>) => {
            state.status = RequestStatus.ERROR;
            state.error = action.payload.message;
        },
        selectPlaylist: (state, action: PayloadAction<string>) => {
            state.selectedPlaylistId = action.payload;
            state.tracks = [];
            state.tracksStatus = RequestStatus.IDLE;
            state.tracksError = undefined;
        },

        fetchPlaylistTracks: (state) => {
            state.tracksStatus = RequestStatus.PENDING;
            state.tracksError = undefined;
        },

        fetchPlaylistTracksSuccess: (state, action: PayloadAction<Track[]>) => {
            state.tracks = action.payload;
            state.tracksStatus = RequestStatus.SUCCESS;
            state.tracksError = undefined;
        },

        fetchPlaylistTracksFailed: (state, action: PayloadAction<ErrorPayload>) => {
            state.tracksStatus = RequestStatus.ERROR;
            state.tracksError = action.payload.message;
        },
        removeTrack: (state, action: PayloadAction<string>) => {
            state.removeTrackStatus = RequestStatus.PENDING;
            state.removeTrackError = undefined;
        },

        removeTrackSuccess: (state) => {
            state.removeTrackStatus = RequestStatus.SUCCESS;
            state.removeTrackError = undefined;
        },

        removeTrackFailed: (state, action: PayloadAction<ErrorPayload>) => {
            state.removeTrackStatus = RequestStatus.ERROR;
            state.removeTrackError = action.payload.message;
        },


    }
});

export const {
    fetchPlaylists,
    fetchPlaylistsSuccess,
    fetchPlaylistsFailed,
    selectPlaylist,
    fetchPlaylistTracks,
    fetchPlaylistTracksSuccess,
    fetchPlaylistTracksFailed,
    removeTrack,
    removeTrackSuccess,
    removeTrackFailed

} = playlistsSlice.actions;

export default playlistsSlice.reducer;
