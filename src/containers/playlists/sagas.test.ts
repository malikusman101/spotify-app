import { put, select } from "@redux-saga/core/effects";

import { addTrackSaga } from "./sagas";
import {
    addTrack,
    addTrackFailed,
    addTrackSuccess,
    fetchPlaylists,
    fetchPlaylistTracks
} from "./slice";
import { Track } from "./types";

const existingTrack: Track = {
    id: "1",
    name: "Clocks",
    artists: ["Coldplay"],
    albumName: "Rush",
    imageUrl: null,
    durationMs: 307000,
    uri: "spotify:track:1"
};

const isCall = (effect: unknown): boolean =>
    (effect as { type?: string })?.type === "CALL";

const runGuard = (
    accessToken: string | undefined,
    playlistId: string | null,
    playlistTracks: Track[],
    uri: string
) => {
    const saga = addTrackSaga(addTrack(uri));
    const effects = [];

    let step = saga.next();
    const injected = [accessToken, playlistId, playlistTracks];
    let index = 0;

    while (!step.done) {
        effects.push(step.value);
        step = saga.next(index < injected.length ? injected[index] : undefined);
        index += 1;
    }

    return effects;
};

describe("addTrackSaga", () => {
    test("reads the token, playlist and tracks before doing anything", () => {
        const saga = addTrackSaga(addTrack("spotify:track:9"));
        expect(saga.next().value).toEqual(select(expect.any(Function)));
        expect(saga.next("token").value).toEqual(select(expect.any(Function)));
        expect(saga.next("playlist-1").value).toEqual(
            select(expect.any(Function))
        );
    });

    test("rejects a duplicate without ever calling Spotify", () => {
        const effects = runGuard(
            "token",
            "playlist-1",
            [existingTrack],
            existingTrack.uri
        );

        expect(effects).toContainEqual(
            put(
                addTrackFailed({
                    message: "This track is already in the playlist."
                })
            )
        );

        expect(effects.some(isCall)).toBe(false);
    });

    test("fails without a token and makes no request", () => {
        const effects = runGuard(undefined, "playlist-1", [], "spotify:track:9");

        expect(effects).toContainEqual(
            put(
                addTrackFailed({
                    message: "No access token available. Please sign in again."
                })
            )
        );
        expect(effects.some(isCall)).toBe(false);
    });

    test("fails without a selected playlist and makes no request", () => {
        const effects = runGuard("token", null, [], "spotify:track:9");

        expect(effects).toContainEqual(
            put(
                addTrackFailed({
                    message: "Please select a playlist before adding tracks."
                })
            )
        );
        expect(effects.some(isCall)).toBe(false);
    });

    test("adds a new track, then refreshes tracks and playlists", () => {
        const saga = addTrackSaga(addTrack("spotify:track:9"));

        saga.next();
        saga.next("token");
        saga.next("playlist-1");

        expect(isCall(saga.next([existingTrack]).value)).toBe(true);

        expect(saga.next().value).toEqual(put(addTrackSuccess()));
        expect(saga.next().value).toEqual(put(fetchPlaylistTracks()));
        expect(saga.next().value).toEqual(put(fetchPlaylists()));
        expect(saga.next().done).toBe(true);
    });

    test("maps a thrown error onto addTrackFailed", () => {
        const saga = addTrackSaga(addTrack("spotify:track:9"));

        saga.next();
        saga.next("token");
        saga.next("playlist-1");
        saga.next([]);

        const thrown = saga.throw(new Error("network down"));
        expect(thrown.value).toEqual(
            put(addTrackFailed({ message: "network down" }))
        );
    });
});
