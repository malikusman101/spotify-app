
import axios, { AxiosResponse } from "axios";

import {
    call,
    delay,
    put,
    select,
    takeLatest,
    takeLeading
} from "@redux-saga/core/effects";

import { SagaIterator } from "redux-saga";

import { RootState } from "../../store/store";
import { selectAccessToken } from "../auth/selectors";
import { Track } from "../playlists/types";

import {
    searchTracks,
    searchTracksFailed,
    searchTracksSuccess,
    loadMoreTracks,
    loadMoreTracksSuccess,
    loadMoreTracksFailed
} from "./slice";

import { SpotifySearchResponse, SpotifySearchTrack } from "./types";

const SEARCH_DEBOUNCE_MS = 400;
const SEARCH_LIMIT = 10;

// Spotify API request
function requestSpotifyTracks(
    query: string,
    accessToken: string,
    offset: number
): Promise<AxiosResponse<SpotifySearchResponse>> {
    return axios.get<SpotifySearchResponse>(
        "https://api.spotify.com/v1/search",
        {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            params: {
                q: query,
                type: "track",
                limit: SEARCH_LIMIT,
                offset
            }
        }
    );
}

// Convert Spotify's track response into our application Track type
const mapSpotifyTrack = (spotifyTrack: SpotifySearchTrack): Track => ({
    id: spotifyTrack.id,
    uri: spotifyTrack.uri,
    name: spotifyTrack.name,
    artists: spotifyTrack.artists.map(artist => artist.name),
    albumName: spotifyTrack.album.name,
    imageUrl: spotifyTrack.album.images?.[0]?.url ?? null,
    durationMs: spotifyTrack.duration_ms
});

// Extract a readable error message
const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        return (
            error.response?.data?.error?.message ??
            error.message ??
            "Failed to search for tracks"
        );
    }

    return error instanceof Error
        ? error.message
        : "Failed to search for tracks";
};

// Check whether a request still belongs to the current search
function* isCurrentSearch(
    query: string,
    offset: number
): SagaIterator {
    const currentQuery: string = yield select(
        (state: RootState) => state.search.query
    );

    const currentOffset: number = yield select(
        (state: RootState) => state.search.offset
    );

    return currentQuery === query && currentOffset === offset;
}

// Initial search request
function* searchTracksSaga(
    action: ReturnType<typeof searchTracks>
): SagaIterator {
    const query = action.payload.trim();

    if (!query) {
        return;
    }

    try {
        yield delay(SEARCH_DEBOUNCE_MS);

        const accessToken: string | undefined = yield select(
            selectAccessToken
        );

        if (!accessToken) {
            yield put(
                searchTracksFailed({
                    message: "No access token available. Please sign in again."
                })
            );
            return;
        }

        const response: AxiosResponse<SpotifySearchResponse> = yield call(
            requestSpotifyTracks,
            query,
            accessToken,
            0
        );

        const spotifyTracks = response.data.tracks;
        const tracks: Track[] = spotifyTracks.items.map(mapSpotifyTrack);

        const nextOffset = spotifyTracks.offset + spotifyTracks.items.length;

        yield put(
            searchTracksSuccess({
                tracks,
                total: spotifyTracks.total,
                offset: nextOffset,
                hasMore: Boolean(spotifyTracks.next) &&
                    spotifyTracks.items.length > 0
            })
        );
    } catch (error: unknown) {
        yield put(
            searchTracksFailed({
                message: getErrorMessage(error)
            })
        );
    }
}

// Load the next page
function* loadMoreTracksSaga(): SagaIterator {
    const query: string = yield select(
        (state: RootState) => state.search.query
    );

    const offset: number = yield select(
        (state: RootState) => state.search.offset
    );

    if (!query || offset === 0) {
        return;
    }

    try {
        const accessToken: string | undefined = yield select(
            selectAccessToken
        );

        if (!accessToken) {
            yield put(
                loadMoreTracksFailed({
                    message: "No access token available. Please sign in again."
                })
            );
            return;
        }

        const response: AxiosResponse<SpotifySearchResponse> = yield call(
            requestSpotifyTracks,
            query,
            accessToken,
            offset
        );

        // Ignore results if the user has started another search
        const isCurrent: boolean = yield call(
            isCurrentSearch,
            query,
            offset
        );

        if (!isCurrent) {
            return;
        }

        const spotifyTracks = response.data.tracks;
        const tracks: Track[] = spotifyTracks.items.map(mapSpotifyTrack);

        const nextOffset = spotifyTracks.offset + spotifyTracks.items.length;

        yield put(
            loadMoreTracksSuccess({
                tracks,
                total: spotifyTracks.total,
                offset: nextOffset,
                hasMore: Boolean(spotifyTracks.next) &&
                    spotifyTracks.items.length > 0
            })
        );
    } catch (error: unknown) {
        const isCurrent: boolean = yield call(
            isCurrentSearch,
            query,
            offset
        );

        if (!isCurrent) {
            return;
        }

        yield put(
            loadMoreTracksFailed({
                message: getErrorMessage(error)
            })
        );
    }
}

// Register Saga watchers
export default function* searchSaga(): SagaIterator {
    yield takeLatest(searchTracks.type, searchTracksSaga);

    yield takeLeading(loadMoreTracks.type, loadMoreTracksSaga);
}
