
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ErrorPayload, RequestStatus } from "../../types/requests";
import { Playlist, Track, TrackSort } from "./types";

interface PlaylistsState {
    items: Playlist[];
    status: RequestStatus;
    error?: string;
    selectedPlaylistId: string | null;



    tracks: Track[];
    tracksStatus: RequestStatus;
    tracksError?: string;
    trackSort: TrackSort;

    removeTrackStatus: RequestStatus;
    removeTrackError?: string;

    addTrackStatus: RequestStatus;
    addTrackError?: string;

    createPlaylistStatus: RequestStatus;
    createPlaylistError?: string;

    removePlaylistStatus: RequestStatus;
    removePlaylistError?: string;

    updatePlaylistStatus: RequestStatus;
    updatePlaylistError?: string;

}

const initialState: PlaylistsState = {
    items: [],
    status: RequestStatus.IDLE,
    selectedPlaylistId: null,


    tracks: [],
    tracksStatus: RequestStatus.IDLE,
    tracksError: undefined,
    trackSort: { field: null, direction: "asc" },

    removeTrackStatus: RequestStatus.IDLE,
    removeTrackError: undefined,

    addTrackStatus: RequestStatus.IDLE,
    addTrackError: undefined,


    createPlaylistStatus: RequestStatus.IDLE,
    createPlaylistError: undefined,

    removePlaylistStatus: RequestStatus.IDLE,
    removePlaylistError: undefined,

    updatePlaylistStatus: RequestStatus.IDLE,
    updatePlaylistError: undefined,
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
        setTrackSort: (state, action: PayloadAction<TrackSort>) => {
            state.trackSort = action.payload;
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



        addTrack: (state, action: PayloadAction<string>) => {
            state.addTrackStatus = RequestStatus.PENDING;
            state.addTrackError = undefined;
        },

        addTrackSuccess: (state) => {
            state.addTrackStatus = RequestStatus.SUCCESS;
            state.addTrackError = undefined;
        },

        resetAddTrackStatus: (state) => {
            state.addTrackStatus = RequestStatus.IDLE;
            state.addTrackError = undefined;
        },

        resetRemoveTrackStatus: (state) => {
            state.removeTrackStatus = RequestStatus.IDLE;
            state.removeTrackError = undefined;
        },

        addTrackFailed: (state, action: PayloadAction<ErrorPayload>) => {
            state.addTrackStatus = RequestStatus.ERROR;
            state.addTrackError = action.payload.message;
        },

        createPlaylist: (
            state,
            _action: PayloadAction<{
                name: string;
                description: string;
            }>
        ) => {
            state.createPlaylistStatus = RequestStatus.PENDING;
            state.createPlaylistError = undefined;
        },

        createPlaylistSuccess: (
            state,
            action: PayloadAction<Playlist>
        ) => {
            state.createPlaylistStatus = RequestStatus.SUCCESS;
            state.createPlaylistError = undefined;

            state.items.unshift(action.payload);

            state.selectedPlaylistId = action.payload.id;

            state.tracks = [];
            state.tracksStatus = RequestStatus.IDLE;
            state.tracksError = undefined;
        },

        createPlaylistFailed: (
            state,
            action: PayloadAction<ErrorPayload>
        ) => {
            state.createPlaylistStatus = RequestStatus.ERROR;
            state.createPlaylistError = action.payload.message;
        },

        removePlaylist: (state, _action: PayloadAction<string>) => {
            state.removePlaylistStatus = RequestStatus.PENDING;
            state.removePlaylistError = undefined;
        },

        removePlaylistSuccess: (state, action: PayloadAction<string>) => {
            const removedPlaylistId = action.payload;

            state.removePlaylistStatus = RequestStatus.SUCCESS;
            state.removePlaylistError = undefined;

            state.items = state.items.filter(
                (playlist) => playlist.id !== removedPlaylistId
            );

            if (state.selectedPlaylistId === removedPlaylistId) {
                state.selectedPlaylistId = null;
                state.tracks = [];
                state.tracksStatus = RequestStatus.IDLE;
                state.tracksError = undefined;
            }
        },

        removePlaylistFailed: (
            state,
            action: PayloadAction<ErrorPayload>
        ) => {
            state.removePlaylistStatus = RequestStatus.ERROR;
            state.removePlaylistError = action.payload.message;
        },

        updatePlaylist: (
            state,
            _action: PayloadAction<{
                playlistId: string;
                name: string;
                description: string;
            }>
        ) => {
            state.updatePlaylistStatus = RequestStatus.PENDING;
            state.updatePlaylistError = undefined;
        },

        updatePlaylistSuccess: (
            state,
            action: PayloadAction<{
                playlistId: string;
                name: string;
                description: string;
            }>
        ) => {
            state.updatePlaylistStatus = RequestStatus.SUCCESS;
            state.updatePlaylistError = undefined;

            const playlist = state.items.find(
                (item) => item.id === action.payload.playlistId
            );

            if (playlist) {
                playlist.name = action.payload.name;
                playlist.description = action.payload.description;
            }
        },

        updatePlaylistFailed: (
            state,
            action: PayloadAction<ErrorPayload>
        ) => {
            state.updatePlaylistStatus = RequestStatus.ERROR;
            state.updatePlaylistError = action.payload.message;
        },


    }
});

export const {
    fetchPlaylists,
    fetchPlaylistsSuccess,
    fetchPlaylistsFailed,
    selectPlaylist,
    setTrackSort,
    fetchPlaylistTracks,
    fetchPlaylistTracksSuccess,
    fetchPlaylistTracksFailed,
    removeTrack,
    removeTrackSuccess,
    removeTrackFailed,
    addTrack,
    addTrackSuccess,
    addTrackFailed,
    resetAddTrackStatus,
    resetRemoveTrackStatus,
    createPlaylist,
    createPlaylistSuccess,
    createPlaylistFailed,
    removePlaylist,
    removePlaylistSuccess,
    removePlaylistFailed,
    updatePlaylist,
    updatePlaylistSuccess,
    updatePlaylistFailed,

} = playlistsSlice.actions;

export default playlistsSlice.reducer;
