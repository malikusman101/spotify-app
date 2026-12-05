import { selectSortedPlaylistTracks } from "./selectors";
import { RootState } from "../../store/store";
import { Track, TrackSort } from "./types";

const track = (
    name: string,
    artist: string,
    album: string,
    durationMs: number
): Track => ({
    id: name,
    name,
    artists: [artist],
    albumName: album,
    imageUrl: null,
    durationMs,
    uri: `spotify:track:${name}`
});

const tracks: Track[] = [
    track("Clocks", "Coldplay", "Rush", 307000),
    track("alpha", "zz top", "Beta", 100000),
    track("Track 10", "ABBA", "Arrival", 200000),
    track("Track 2", "ABBA", "Arrival", 150000)
];

const stateWith = (trackSort: TrackSort) =>
    ({ playlists: { tracks, trackSort } } as unknown as RootState);

const names = (trackSort: TrackSort) =>
    selectSortedPlaylistTracks(stateWith(trackSort)).map((t) => t.name);

const playlistOrder = ["Clocks", "alpha", "Track 10", "Track 2"];

describe("selectSortedPlaylistTracks", () => {
    test("returns the original order when no field is chosen", () => {
        expect(names({ field: null, direction: "asc" })).toEqual(playlistOrder);
    });

    test("returns the same array reference when unsorted", () => {
        const result = selectSortedPlaylistTracks(
            stateWith({ field: null, direction: "asc" })
        );
        expect(result).toBe(tracks);
    });

    test("sorts by name ignoring case and reading numbers as numbers", () => {
        expect(names({ field: "name", direction: "asc" })).toEqual([
            "alpha",
            "Clocks",
            "Track 2",
            "Track 10"
        ]);
    });

    test("descending is the exact reverse of ascending", () => {
        const asc = names({ field: "name", direction: "asc" });
        const desc = names({ field: "name", direction: "desc" });
        expect(desc).toEqual([...asc].reverse());
    });

    test("sorts by artist", () => {
        expect(names({ field: "artists", direction: "asc" })).toEqual([
            "Track 10",
            "Track 2",
            "Clocks",
            "alpha"
        ]);
    });

    test("sorts by duration numerically", () => {
        expect(names({ field: "durationMs", direction: "asc" })).toEqual([
            "alpha",
            "Track 2",
            "Track 10",
            "Clocks"
        ]);
    });

    test("never mutates the tracks held in state", () => {
        names({ field: "name", direction: "desc" });
        names({ field: "durationMs", direction: "asc" });
        expect(tracks.map((t) => t.name)).toEqual(playlistOrder);
    });
});
