import axios, { AxiosResponse } from "axios";

import {
    call,
    put,
    select,
    takeLatest
} from "@redux-saga/core/effects";

import { SagaIterator } from "redux-saga";

import { selectAccessToken } from "../auth/selectors";
import { selectSelectedPlaylistId } from "./selectors";

import {
    fetchPlaylists,
    fetchPlaylistsFailed,
    fetchPlaylistsSuccess,
    selectPlaylist,
    fetchPlaylistTracks,
    fetchPlaylistTracksSuccess,
    fetchPlaylistTracksFailed,
    removeTrack,
    removeTrackSuccess,
    removeTrackFailed
} from "./slice";

import { Playlist, Track } from "./types";

interface SpotifyPlaylist {
    id: string;
    name: string;
    description: string | null;
    images: {
        url: string;
    }[];
    items: {
        total: number;
    };
}

interface SpotifyPlaylistsResponse {
    items: SpotifyPlaylist[];
    next: string | null;
}

interface SpotifyTrack {
    id: string | null;
    name: string;
    type: string;
    uri: string;
    duration_ms: number;
    artists: {
        name: string;
    }[];
    album?: {
        name?: string;
        images?: {
            url: string;
        }[];
    } | null;
}

interface SpotifyPlaylistItem {
    item: SpotifyTrack | null;
}

interface SpotifyPlaylistTracksResponse {
    items: SpotifyPlaylistItem[];
    next: string | null;
}

interface RemovePlaylistItemsRequest {
    items: {
        uri: string;
    }[];
}



function requestPlaylists(
    url: string,
    accessToken: string
): Promise<AxiosResponse<SpotifyPlaylistsResponse>> {
    return axios.get<SpotifyPlaylistsResponse>(url, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });
}

function* fetchPlaylistsSaga(): SagaIterator {
    try {
        // access token from redux
        const accessToken: string | undefined = yield select(selectAccessToken);

        if (!accessToken) {
            yield put(fetchPlaylistsFailed({ message: "No access token available" }));
            return;
        }

        // get  playlists with limit 50
        let nextUrl: string | null =
            "https://api.spotify.com/v1/me/playlists?limit=50";

        const playlists: Playlist[] = [];

        // Fetch every page until Spotify returns next: null
        while (nextUrl) {
            const response: AxiosResponse<SpotifyPlaylistsResponse> = yield call(
                requestPlaylists,
                nextUrl,
                accessToken
            );

            const data = response.data;

            // Convert Spotify objects into our application model
            const mappedPlaylists: Playlist[] = data.items.map((playlist) => ({
                id: playlist.id,
                name: playlist.name,
                description: playlist.description ?? "",
                imageUrl: playlist.images?.[0]?.url ?? null,
                trackCount: playlist.items.total
            }));

            playlists.push(...mappedPlaylists);

            // Get the URL for the next page
            nextUrl = data.next;
        }

        // Save the playlists in Redux
        yield put(fetchPlaylistsSuccess(playlists));
    } catch (error: unknown) {
        const message = axios.isAxiosError(error)
            ? error.response?.data?.error?.message ?? error.message
            : error instanceof Error
                ? error.message
                : "Failed to fetch playlists";

        yield put(fetchPlaylistsFailed({ message }));
    }
}

function* selectPlaylistSaga(): SagaIterator {
    yield put(fetchPlaylistTracks());
}

function requestPlaylistTracks(
    url: string,
    accessToken: string
): Promise<AxiosResponse<SpotifyPlaylistTracksResponse>> {
    return axios.get<SpotifyPlaylistTracksResponse>(url, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });
}

function* fetchPlaylistTracksSaga(): SagaIterator {
    try {
        const accessToken: string | undefined = yield select(selectAccessToken);

        const playlistId: string | null = yield select(
            selectSelectedPlaylistId
        );

        if (!accessToken) {
            yield put(
                fetchPlaylistTracksFailed({
                    message: "No access token available"
                })
            );
            return;
        }

        if (!playlistId) {
            yield put(
                fetchPlaylistTracksFailed({
                    message: "No playlist selected"
                })
            );
            return;
        }

        let nextUrl: string | null =
            `https://api.spotify.com/v1/playlists/${playlistId}/items?limit=50`;

        const tracks: Track[] = [];

        while (nextUrl) {
            const response: AxiosResponse<SpotifyPlaylistTracksResponse> =
                yield call(requestPlaylistTracks, nextUrl, accessToken);

            const data = response.data;

            const mappedTracks: Track[] = data.items
                .filter(
                    (playlistItem) =>
                        playlistItem.item?.type === "track" &&
                        playlistItem.item.id !== null
                )
                .map((playlistItem) => {
                    const track = playlistItem.item as SpotifyTrack;

                    return {
                        id: track.id as string,
                        name: track.name,
                        artists: track.artists.map((artist) => artist.name),
                        albumName: track.album?.name ?? "Unknown album",
                        imageUrl: track.album?.images?.[0]?.url ?? null,
                        durationMs: track.duration_ms,
                        uri: track.uri
                    };
                });

            tracks.push(...mappedTracks);

            nextUrl = data.next;
        }
        console.log("Fetched playlist tracks:", tracks);
        yield put(fetchPlaylistTracksSuccess(tracks));

    } catch (error: unknown) {
        const message =
            axios.isAxiosError(error)
                ? error.response?.data?.error?.message ?? error.message
                : error instanceof Error
                    ? error.message
                    : "Failed to fetch playlist tracks";

        yield put(fetchPlaylistTracksFailed({ message }));
    }
}


function requestRemovePlaylistItem(
    playlistId: string,
    accessToken: string,
    uri: string
) {
    const body: RemovePlaylistItemsRequest = {
        items: [{ uri }]
    };

    return axios.delete(
        `https://api.spotify.com/v1/playlists/${playlistId}/items`,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json"
            },
            data: body
        }
    );
}


function* removeTrackSaga(
    action: ReturnType<typeof removeTrack>
): SagaIterator {
    try {
        const accessToken: string | undefined = yield select(selectAccessToken);

        const playlistId: string | null = yield select(
            selectSelectedPlaylistId
        );

        if (!accessToken) {
            yield put(
                removeTrackFailed({
                    message: "No access token available"
                })
            );
            return;
        }

        if (!playlistId) {
            yield put(
                removeTrackFailed({
                    message: "No playlist selected"
                })
            );
            return;
        }

        yield call(
            requestRemovePlaylistItem,
            playlistId,
            accessToken,
            action.payload
        );

        yield put(removeTrackSuccess());

        yield put(fetchPlaylistTracks());

        yield put(fetchPlaylists());

    } catch (error: unknown) {
        const message = axios.isAxiosError(error)
            ? error.response?.data?.error?.message ?? error.message
            : error instanceof Error
                ? error.message
                : "Failed to remove track";

        yield put(removeTrackFailed({ message }));
    }
}

export default function* playlistsSaga(): SagaIterator {
    yield takeLatest(fetchPlaylists.type, fetchPlaylistsSaga);
    yield takeLatest(selectPlaylist.type, selectPlaylistSaga);
    yield takeLatest(fetchPlaylistTracks.type, fetchPlaylistTracksSaga);
    yield takeLatest(removeTrack.type, removeTrackSaga);
}