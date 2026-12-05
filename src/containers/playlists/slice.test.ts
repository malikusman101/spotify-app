import reducer, {
    selectPlaylist,
    fetchPlaylistTracksSuccess,
    setTrackSort,
    addTrack,
    addTrackSuccess,
    addTrackFailed,
    resetAddTrackStatus,
    removeTrackSuccess,
    resetRemoveTrackStatus
} from "./slice";

import { RequestStatus } from "../../types/requests";
import { Track } from "./types";

const track: Track = {
    id: "1",
    name: "Clocks",
    artists: ["Coldplay"],
    albumName: "A Rush of Blood to the Head",
    imageUrl: null,
    durationMs: 307000,
    uri: "spotify:track:1"
};

const initial = reducer(undefined, { type: "@@INIT" });

describe("playlists slice", () => {
    test("starts with no sort applied", () => {
        expect(initial.trackSort).toEqual({ field: null, direction: "asc" });
    });

    test("selecting a playlist clears the previous playlist's tracks", () => {
        const withTracks = reducer(initial, fetchPlaylistTracksSuccess([track]));
        expect(withTracks.tracks).toHaveLength(1);

        const switched = reducer(withTracks, selectPlaylist("other-playlist"));
        expect(switched.tracks).toEqual([]);
        expect(switched.tracksStatus).toBe(RequestStatus.IDLE);
        expect(switched.selectedPlaylistId).toBe("other-playlist");
    });

    test("setTrackSort stores the choice without touching the tracks", () => {
        const withTracks = reducer(initial, fetchPlaylistTracksSuccess([track]));
        const sorted = reducer(
            withTracks,
            setTrackSort({ field: "name", direction: "desc" })
        );

        expect(sorted.trackSort).toEqual({ field: "name", direction: "desc" });
        expect(sorted.tracks).toBe(withTracks.tracks);
    });

    test("add-track status cycles pending then success then idle", () => {
        const pending = reducer(initial, addTrack("spotify:track:2"));
        expect(pending.addTrackStatus).toBe(RequestStatus.PENDING);

        const success = reducer(pending, addTrackSuccess());
        expect(success.addTrackStatus).toBe(RequestStatus.SUCCESS);

        const dismissed = reducer(success, resetAddTrackStatus());
        expect(dismissed.addTrackStatus).toBe(RequestStatus.IDLE);
    });

    test("resetting the add-track status also clears the error message", () => {
        const failed = reducer(
            initial,
            addTrackFailed({ message: "This track is already in the playlist." })
        );
        expect(failed.addTrackStatus).toBe(RequestStatus.ERROR);
        expect(failed.addTrackError).toBeDefined();

        const dismissed = reducer(failed, resetAddTrackStatus());
        expect(dismissed.addTrackStatus).toBe(RequestStatus.IDLE);
        expect(dismissed.addTrackError).toBeUndefined();
    });

    test("remove-track status can be dismissed", () => {
        const removed = reducer(initial, removeTrackSuccess());
        expect(removed.removeTrackStatus).toBe(RequestStatus.SUCCESS);

        const dismissed = reducer(removed, resetRemoveTrackStatus());
        expect(dismissed.removeTrackStatus).toBe(RequestStatus.IDLE);
    });

    test("a failing add does not disturb the playlist list", () => {
        const failed = reducer(
            initial,
            addTrackFailed({ message: "nope" })
        );

        expect(failed.status).toBe(initial.status);
        expect(failed.error).toBeUndefined();
    });
});
