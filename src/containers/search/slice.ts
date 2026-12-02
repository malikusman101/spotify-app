
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ErrorPayload, RequestStatus } from "../../types/requests";
import { Track } from "../playlists/types";

interface SearchState {
    query: string;
    results: Track[];
    status: RequestStatus;
    error?: string;

    // Pagination state
    offset: number;
    total: number;
    hasMore: boolean;

    // Separate status for loading the next page
    loadMoreStatus: RequestStatus;
    loadMoreError?: string;
}

const initialState: SearchState = {
    query: "",
    results: [],
    status: RequestStatus.IDLE,
    error: undefined,

    offset: 0,
    total: 0,
    hasMore: false,

    loadMoreStatus: RequestStatus.IDLE,
    loadMoreError: undefined
};

const searchSlice = createSlice({
    name: "search",
    initialState,
    reducers: {
        // First page of search results
        searchTracks: (state, action: PayloadAction<string>) => {
            const query = action.payload.trim();

            state.query = query;
            state.error = undefined;
            state.loadMoreError = undefined;
            state.loadMoreStatus = RequestStatus.IDLE;

            if (!query) {
                state.results = [];
                state.status = RequestStatus.IDLE;
                state.offset = 0;
                state.total = 0;
                state.hasMore = false;
                return;
            }

            // Reset pagination for a new search
            state.results = [];
            state.status = RequestStatus.PENDING;
            state.offset = 0;
            state.total = 0;
            state.hasMore = false;
        },

        searchTracksSuccess: (
            state,
            action: PayloadAction<{
                tracks: Track[];
                total: number;
                offset: number;
                hasMore: boolean;
            }>
        ) => {
            state.results = action.payload.tracks;
            state.total = action.payload.total;
            state.offset = action.payload.offset;
            state.hasMore = action.payload.hasMore;
            state.status = RequestStatus.SUCCESS;
            state.error = undefined;
        },

        searchTracksFailed: (
            state,
            action: PayloadAction<ErrorPayload>
        ) => {
            state.status = RequestStatus.ERROR;
            state.error = action.payload.message;
        },

        // Request the next page
        loadMoreTracks: (state) => {
            if (
                state.status !== RequestStatus.SUCCESS ||
                !state.hasMore ||
                state.loadMoreStatus === RequestStatus.PENDING
            ) {
                return;
            }

            state.loadMoreStatus = RequestStatus.PENDING;
            state.loadMoreError = undefined;
        },
        // Append the next page to existing results
        loadMoreTracksSuccess: (
            state,
            action: PayloadAction<{
                tracks: Track[];
                total: number;
                offset: number;
                hasMore: boolean;
            }>
        ) => {
            const existingUris = new Set(
                state.results.map(track => track.uri)
            );

            const newTracks = action.payload.tracks.filter(
                track => !existingUris.has(track.uri)
            );

            state.results.push(...newTracks);
            state.total = action.payload.total;
            state.offset = action.payload.offset;
            state.hasMore = action.payload.hasMore;
            state.loadMoreStatus = RequestStatus.SUCCESS;
            state.loadMoreError = undefined;
        },

        loadMoreTracksFailed: (
            state,
            action: PayloadAction<ErrorPayload>
        ) => {
            state.loadMoreStatus = RequestStatus.ERROR;
            state.loadMoreError = action.payload.message;
        },

        clearSearch: (state) => {
            state.query = "";
            state.results = [];
            state.status = RequestStatus.IDLE;
            state.error = undefined;

            state.offset = 0;
            state.total = 0;
            state.hasMore = false;

            state.loadMoreStatus = RequestStatus.IDLE;
            state.loadMoreError = undefined;
        }
    }
});

export const {
    searchTracks,
    searchTracksSuccess,
    searchTracksFailed,
    loadMoreTracks,
    loadMoreTracksSuccess,
    loadMoreTracksFailed,
    clearSearch
} = searchSlice.actions;

export default searchSlice.reducer;
