import reducer, { searchTracks } from "./slice";
import { RequestStatus } from "../../types/requests";

const initial = reducer(undefined, { type: "@@INIT" });

describe("search slice", () => {
    test("keeps spaces in the query so multi-word searches are possible", () => {
        const typed = reducer(initial, searchTracks("daft "));
        expect(typed.query).toBe("daft ");

        const completed = reducer(typed, searchTracks("daft punk"));
        expect(completed.query).toBe("daft punk");
    });

    test("a whitespace-only query is not treated as a search", () => {
        const blank = reducer(initial, searchTracks("   "));
        expect(blank.query).toBe("   ");
        expect(blank.status).not.toBe(RequestStatus.PENDING);
        expect(blank.results).toEqual([]);
    });

    test("a real query moves the request into pending", () => {
        const searching = reducer(initial, searchTracks("clocks"));
        expect(searching.status).toBe(RequestStatus.PENDING);
    });
});
