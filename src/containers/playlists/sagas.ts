import axios from "axios";

import { call, put, select, takeLatest } from "@redux-saga/core/effects"
import { SagaIterator } from "redux-saga";

import { selectAccessToken } from "../auth/selectors";
import {
    fetchPlaylists,
    fetchPlaylistsFailed,
    fetchPlaylistsSuccess
} from "./slice";
import { Playlist } from "./types";
import { AxiosResponse } from "axios";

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
        const message =
            error instanceof Error
                ? error.message
                : "Failed to fetch playlists";

        yield put(fetchPlaylistsFailed({ message }));
    }
}

export default function* playlistsSaga(): SagaIterator {
    yield takeLatest(fetchPlaylists.type, fetchPlaylistsSaga);
}
