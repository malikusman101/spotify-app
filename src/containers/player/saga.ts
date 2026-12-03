
import axios from "axios";

import {
    call,
    put,
    select,
    takeLatest
} from "redux-saga/effects";

import { SagaIterator } from "redux-saga";

import { selectAccessToken } from "../auth/selectors";
import { Track } from "../playlists/types";

import {
    selectPlayerDeviceId,
    selectPlaybackQueue,
    selectCurrentQueueIndex
} from "./selectors";

import {
    initializePlayer,
    playTrack,
    playTrackFromQueue,
    setQueueIndex,
    pausePlayback,
    resumePlayback,
    playNextTrack,
    playPreviousTrack,
    seekToPosition,
    changeVolume,
    playbackCommandFailed
} from "./slice";

import {
    pauseSpotifyPlayer,
    resumeSpotifyPlayer
} from "./playerService";

import { initializePlayerSaga } from "./playerInitializationSaga";

const SPOTIFY_API_URL = "https://api.spotify.com/v1";

interface SpotifyRequest {
    accessToken: string;
    deviceId: string;
}

const makeHeaders = (accessToken: string) => ({
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json"
});

function* getPlayerCredentials(): SagaIterator {
    const accessToken: string | undefined =
        yield select(selectAccessToken);

    const deviceId: string | null =
        yield select(selectPlayerDeviceId);

    if (!accessToken) {
        throw new Error("You need to sign in to Spotify.");
    }

    if (!deviceId) {
        throw new Error("The Spotify player is not ready yet.");
    }

    return { accessToken, deviceId } as SpotifyRequest;
}


function* playTrackOnSpotify(track: Track): SagaIterator {
    const { accessToken, deviceId }: SpotifyRequest =
        yield call(getPlayerCredentials);

    if (!track.uri) {
        throw new Error("This track does not have a Spotify URI.");
    }

    yield call(
        axios.put,
        `${SPOTIFY_API_URL}/me/player/play`,
        {
            uris: [track.uri]
        },
        {
            params: { device_id: deviceId },
            headers: makeHeaders(accessToken)
        }
    );
}


function* handlePlaybackError(
    error: unknown,
    fallbackMessage: string
): SagaIterator {
    if (axios.isAxiosError(error)) {
        console.error("Spotify playback request failed:", {
            status: error.response?.status,
            data: error.response?.data,
            requestUrl: error.config?.url,
            requestParams: error.config?.params
        });

        yield put(
            playbackCommandFailed(
                error.response?.data?.error?.message ??
                fallbackMessage
            )
        );

        return;
    }

    yield put(
        playbackCommandFailed(
            error instanceof Error
                ? error.message
                : fallbackMessage
        )
    );
}


function* playTrackSaga(
    action: ReturnType<typeof playTrack>
): SagaIterator {
    try {
        yield call(playTrackOnSpotify, action.payload);
    } catch (error) {
        yield call(
            handlePlaybackError,
            error,
            "Unable to play this track."
        );
    }
}


function* playTrackFromQueueSaga(
    action: ReturnType<typeof playTrackFromQueue>
): SagaIterator {
    try {
        yield call(
            playTrackOnSpotify,
            action.payload.track
        );
    } catch (error) {
        yield call(
            handlePlaybackError,
            error,
            "Unable to play this track."
        );
    }
}

function* pausePlaybackSaga(): SagaIterator {
    try {
        yield call(pauseSpotifyPlayer);
    } catch (error) {
        yield call(
            handlePlaybackError,
            error,
            "Unable to pause playback."
        );
    }
}


function* resumePlaybackSaga(): SagaIterator {
    try {
        yield call(resumeSpotifyPlayer);
    } catch (error) {
        yield call(
            handlePlaybackError,
            error,
            "Unable to resume playback."
        );
    }
}

function* playNextTrackSaga(): SagaIterator {
    try {
        const queue: Track[] =
            yield select(selectPlaybackQueue);

        const currentIndex: number =
            yield select(selectCurrentQueueIndex);

        const nextIndex = currentIndex + 1;

        if (
            currentIndex < 0 ||
            nextIndex >= queue.length
        ) {
            return;
        }

        const nextTrack = queue[nextIndex];

        yield call(playTrackOnSpotify, nextTrack);

        yield put(setQueueIndex(nextIndex));
    } catch (error) {
        yield call(
            handlePlaybackError,
            error,
            "Unable to play the next track."
        );
    }
}

function* playPreviousTrackSaga(): SagaIterator {
    try {
        const queue: Track[] =
            yield select(selectPlaybackQueue);

        const currentIndex: number =
            yield select(selectCurrentQueueIndex);

        const previousIndex = currentIndex - 1;

        if (
            currentIndex <= 0 ||
            previousIndex >= queue.length
        ) {
            return;
        }

        const previousTrack = queue[previousIndex];

        yield call(playTrackOnSpotify, previousTrack);

        yield put(setQueueIndex(previousIndex));
    } catch (error) {
        yield call(
            handlePlaybackError,
            error,
            "Unable to play the previous track."
        );
    }
}

function* seekToPositionSaga(
    action: ReturnType<typeof seekToPosition>
): SagaIterator {
    try {
        const { accessToken, deviceId }: SpotifyRequest =
            yield call(getPlayerCredentials);

        const positionMs = Math.max(0, action.payload);

        yield call(
            axios.put,
            `${SPOTIFY_API_URL}/me/player/seek`,
            null,
            {
                params: {
                    position_ms: positionMs,
                    device_id: deviceId
                },
                headers: makeHeaders(accessToken)
            }
        );
    } catch (error) {
        yield call(
            handlePlaybackError,
            error,
            "Unable to seek to this position."
        );
    }
}


function* changeVolumeSaga(
    action: ReturnType<typeof changeVolume>
): SagaIterator {
    try {
        const { accessToken, deviceId }: SpotifyRequest =
            yield call(getPlayerCredentials);

        const volume = Math.max(
            0,
            Math.min(100, action.payload)
        );

        yield call(
            axios.put,
            `${SPOTIFY_API_URL}/me/player/volume`,
            null,
            {
                params: {
                    volume_percent: volume,
                    device_id: deviceId
                },
                headers: makeHeaders(accessToken)
            }
        );
    } catch (error) {
        yield call(
            handlePlaybackError,
            error,
            "Unable to change the volume."
        );
    }
}

export default function* playerSaga(): SagaIterator {
    yield takeLatest(
        initializePlayer.type,
        initializePlayerSaga
    );

    yield takeLatest(
        playTrack.type,
        playTrackSaga
    );

    yield takeLatest(
        playTrackFromQueue.type,
        playTrackFromQueueSaga
    );

    yield takeLatest(
        pausePlayback.type,
        pausePlaybackSaga
    );

    yield takeLatest(
        resumePlayback.type,
        resumePlaybackSaga
    );

    yield takeLatest(
        playNextTrack.type,
        playNextTrackSaga
    );

    yield takeLatest(
        playPreviousTrack.type,
        playPreviousTrackSaga
    );

    yield takeLatest(
        seekToPosition.type,
        seekToPositionSaga
    );

    yield takeLatest(
        changeVolume.type,
        changeVolumeSaga
    );
}
