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


import { selectAccessToken, selectUser } from "../auth/selectors";
import { User } from "../auth/slice";
import { selectPlaylistTracks, selectSelectedPlaylistId } from "./selectors";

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
} from "./slice";

import { Playlist, Track } from "./types";

interface SpotifyPlaylist {
    id: string;
    name: string;
    description: string | null;
    images: {
        url: string;
    }[];
    items?: {
        total: number;
    };
    owner?: { id: string };
    collaborative?: boolean;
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


interface CreatePlaylistRequest {
    name: string;
    description: string;
    public: boolean;
}

interface SpotifyCreatedPlaylist {
    id: string;
    name: string;
    description: string | null;
    images: {
        url: string;
    }[];
    tracks?: {
        total: number;
    };
    items?: {
        total: number;
    };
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
        const user: User | undefined = yield select(selectUser);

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

            // /me/playlists returns playlists we own AND ones we only follow.
            const editablePlaylists = data.items.filter(
                (playlist) =>
                    playlist.collaborative ||
                    (Boolean(user?.userId) &&
                        playlist.owner?.id === user?.userId)
            );
            // Convert Spotify objects into our application model
            const mappedPlaylists: Playlist[] = editablePlaylists.map((playlist) => ({
                id: playlist.id,
                name: playlist.name,
                description: playlist.description ?? "",
                imageUrl: playlist.images?.[0]?.url ?? null,
                trackCount: playlist.items?.total ?? 0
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


function requestRemovePlaylist(
    accessToken: string,
    playlistId: string
): Promise<AxiosResponse<void>> {
    const playlistUri = `spotify:playlist:${playlistId}`;

    return axios.delete<void>(
        "https://api.spotify.com/v1/me/library",
        {
            params: {
                uris: playlistUri
            },
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }
    );
}




interface AddPlaylistItemsRequest {
    uris: string[];
}

function requestCreatePlaylist(
    accessToken: string,
    playlistData: CreatePlaylistRequest
): Promise<AxiosResponse<SpotifyCreatedPlaylist>> {
    return axios.post<SpotifyCreatedPlaylist>(
        "https://api.spotify.com/v1/me/playlists",
        playlistData,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json"
            }
        }
    );
}

function requestAddPlaylistItem(
    playlistId: string,
    accessToken: string,
    uri: string
) {
    const body: AddPlaylistItemsRequest = {
        uris: [uri]
    };

    return axios.post(
        `https://api.spotify.com/v1/playlists/${playlistId}/items`,
        body,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json"
            }
        }
    );
}


export function* addTrackSaga(
    action: ReturnType<typeof addTrack>
): SagaIterator {
    try {
        const accessToken: string | undefined = yield select(
            selectAccessToken
        );

        const playlistId: string | null = yield select(
            selectSelectedPlaylistId
        );

        const playlistTracks: Track[] = yield select(
            selectPlaylistTracks
        );

        if (!accessToken) {
            yield put(
                addTrackFailed({
                    message: "No access token available. Please sign in again."
                })
            );
            return;
        }

        if (!playlistId) {
            yield put(
                addTrackFailed({
                    message: "Please select a playlist before adding tracks."
                })
            );
            return;
        }

        const trackAlreadyExists = playlistTracks.some(
            (playlistTrack) => playlistTrack.uri === action.payload
        );

        if (trackAlreadyExists) {
            yield put(
                addTrackFailed({
                    message: "This track is already in the playlist."
                })
            );
            return;
        }

        yield call(
            requestAddPlaylistItem,
            playlistId,
            accessToken,
            action.payload
        );

        yield put(addTrackSuccess());

        yield put(fetchPlaylistTracks());
        yield put(fetchPlaylists());

    } catch (error: unknown) {
        const message = axios.isAxiosError(error)
            ? error.response?.data?.error?.message ?? error.message
            : error instanceof Error
                ? error.message
                : "Failed to add track";

        yield put(addTrackFailed({ message }));
    }
}


function* createPlaylistSaga(
    action: ReturnType<typeof createPlaylist>
): SagaIterator {
    try {
        const accessToken: string | undefined = yield select(
            selectAccessToken
        );

        if (!accessToken) {
            yield put(
                createPlaylistFailed({
                    message: "No access token available. Please sign in again."
                })
            );
            return;
        }

        const response: AxiosResponse<SpotifyCreatedPlaylist> = yield call(
            requestCreatePlaylist,
            accessToken,
            {
                name: action.payload.name.trim(),
                description: action.payload.description.trim(),
                public: false
            }
        );

        const spotifyPlaylist = response.data;

        const newPlaylist: Playlist = {
            id: spotifyPlaylist.id,
            name: spotifyPlaylist.name,
            description: spotifyPlaylist.description ?? "",
            imageUrl: spotifyPlaylist.images?.[0]?.url ?? null,
            trackCount:
                spotifyPlaylist.tracks?.total ??
                spotifyPlaylist.items?.total ??
                0
        };

        yield put(createPlaylistSuccess(newPlaylist));

        // Load the newly created playlist's tracks.
        yield put(fetchPlaylistTracks());

    } catch (error: unknown) {
        const message = axios.isAxiosError(error)
            ? error.response?.data?.error?.message ?? error.message
            : error instanceof Error
                ? error.message
                : "Failed to create playlist";

        yield put(createPlaylistFailed({ message }));
    }
}

function* removePlaylistSaga(
    action: ReturnType<typeof removePlaylist>
): SagaIterator {
    try {
        const accessToken: string | undefined = yield select(
            selectAccessToken
        );

        if (!accessToken) {
            yield put(
                removePlaylistFailed({
                    message: "No access token available. Please sign in again."
                })
            );
            return;
        }

        yield call(
            requestRemovePlaylist,
            accessToken,
            action.payload
        );

        yield put(removePlaylistSuccess(action.payload));

    } catch (error: unknown) {
        const message = axios.isAxiosError(error)
            ? error.response?.data?.error?.message ?? error.message
            : error instanceof Error
                ? error.message
                : "Failed to remove playlist";

        yield put(removePlaylistFailed({ message }));
    }
}



interface UpdatePlaylistRequest {
    name: string;
    description: string;
}

function requestUpdatePlaylist(
    playlistId: string,
    accessToken: string,
    playlistData: UpdatePlaylistRequest
): Promise<AxiosResponse<void>> {
    return axios.put<void>(
        `https://api.spotify.com/v1/playlists/${playlistId}`,
        playlistData,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json"
            }
        }
    );
}


function* updatePlaylistSaga(
    action: ReturnType<typeof updatePlaylist>
): SagaIterator {
    try {
        const accessToken: string | undefined = yield select(
            selectAccessToken
        );

        if (!accessToken) {
            yield put(
                updatePlaylistFailed({
                    message: "No access token available. Please sign in again."
                })
            );
            return;
        }

        const { playlistId, name, description } = action.payload;

        yield call(
            requestUpdatePlaylist,
            playlistId,
            accessToken,
            {
                name: name.trim(),
                description: description.trim()
            }
        );

        yield put(
            updatePlaylistSuccess({
                playlistId,
                name: name.trim(),
                description: description.trim()
            })
        );

    } catch (error: unknown) {
        const message = axios.isAxiosError(error)
            ? error.response?.data?.error?.message ?? error.message
            : error instanceof Error
                ? error.message
                : "Failed to update playlist";

        yield put(updatePlaylistFailed({ message }));
    }
}

const NOTICE_TIMEOUT_MS = 4000;

function* dismissAddTrackNotice(): SagaIterator {
    yield delay(NOTICE_TIMEOUT_MS);
    yield put(resetAddTrackStatus());
}

function* dismissRemoveTrackNotice(): SagaIterator {
    yield delay(NOTICE_TIMEOUT_MS);
    yield put(resetRemoveTrackStatus());
}

export default function* playlistsSaga(): SagaIterator {
    yield takeLatest(fetchPlaylists.type, fetchPlaylistsSaga);
    yield takeLatest(selectPlaylist.type, selectPlaylistSaga);
    yield takeLatest(fetchPlaylistTracks.type, fetchPlaylistTracksSaga);

    yield takeLeading(createPlaylist.type, createPlaylistSaga);
    yield takeLeading(removePlaylist.type, removePlaylistSaga);
    yield takeLeading(updatePlaylist.type, updatePlaylistSaga);

    yield takeLatest(removeTrack.type, removeTrackSaga);
    yield takeLeading(addTrack.type, addTrackSaga);

    yield takeLatest(
        [addTrackSuccess.type, addTrackFailed.type],
        dismissAddTrackNotice
    );

    yield takeLatest(
        [removeTrackSuccess.type, removeTrackFailed.type],
        dismissRemoveTrackNotice
    );
}