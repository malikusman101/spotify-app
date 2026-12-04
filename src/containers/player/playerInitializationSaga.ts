
import {
    call,
    put,
    take
} from "redux-saga/effects";

import {
    eventChannel,
    EventChannel
} from "redux-saga";

import { SagaIterator } from "redux-saga";

import { accessTokenStorageKey } from "../auth/utils";
import { Track } from "../playlists/types";

import {
    initializeSpotifyPlayer,
    disconnectSpotifyPlayer,
    PlayerServiceCallbacks
} from "./playerService";

import {
    playerReady,
    playerNotReady,
    playerFailed,
    playbackStateChanged
} from "./slice";

interface PlayerEventReady {
    type: "READY";
    deviceId: string;
}

interface PlayerEventNotReady {
    type: "NOT_READY";
}

interface PlayerEventStateChanged {
    type: "STATE_CHANGED";
    state: {
        currentTrack: Track | null;
        isPlaying: boolean;
        positionMs: number;
        durationMs: number;
    };
}

interface PlayerEventError {
    type: "ERROR";
    message: string;
}

type PlayerEvent =
    | PlayerEventReady
    | PlayerEventNotReady
    | PlayerEventStateChanged
    | PlayerEventError;

const createPlayerEventChannel = (): EventChannel<PlayerEvent> => {
    return eventChannel<PlayerEvent>((emit) => {
        const callbacks: PlayerServiceCallbacks = {
            onReady: (deviceId) => {
                emit({
                    type: "READY",
                    deviceId
                });
            },

            onNotReady: () => {
                emit({
                    type: "NOT_READY"
                });
            },

            onStateChanged: (state) => {
                emit({
                    type: "STATE_CHANGED",
                    state
                });
            },

            onError: (message) => {
                emit({
                    type: "ERROR",
                    message
                });
            }
        };

        const getAccessToken = (): string | undefined => {
            return (
                localStorage.getItem(accessTokenStorageKey) ??
                undefined
            );
        };

        initializeSpotifyPlayer(
            getAccessToken,
            callbacks
        ).catch((error: unknown) => {
            emit({
                type: "ERROR",
                message:
                    error instanceof Error
                        ? error.message
                        : "Unable to initialize the Spotify player."
            });
        });

        // Called when the Saga closes the channel.
        return () => {
            disconnectSpotifyPlayer();
        };
    });
};


export function* initializePlayerSaga(): SagaIterator {
    let channel: EventChannel<PlayerEvent> | undefined;

    try {
        const playerChannel: EventChannel<PlayerEvent> =
            yield call(createPlayerEventChannel);

        channel = playerChannel;

        while (true) {
            const event: PlayerEvent = yield take(playerChannel);

            switch (event.type) {
                case "READY":
                    yield put(playerReady(event.deviceId));
                    break;

                case "NOT_READY":
                    yield put(playerNotReady());
                    break;

                case "STATE_CHANGED":
                    yield put(playbackStateChanged(event.state));
                    break;

                case "ERROR":
                    yield put(playerFailed(event.message));
                    break;

                default:
                    break;
            }
        }
    } catch (error) {
        yield put(
            playerFailed(
                error instanceof Error
                    ? error.message
                    : "Unable to initialize the Spotify player."
            )
        );
    } finally {
        if (channel) {
            channel.close();
        }
    }
}

