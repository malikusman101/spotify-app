
import { createSelector } from "@reduxjs/toolkit";

import { RootState } from "../../store/store";

const selectSearchState = (state: RootState) => state.search;

// Existing search selectors
export const selectSearchQuery = createSelector(
    selectSearchState,
    search => search.query
);

export const selectSearchResults = createSelector(
    selectSearchState,
    search => search.results
);

export const selectSearchStatus = createSelector(
    selectSearchState,
    search => search.status
);

export const selectSearchError = createSelector(
    selectSearchState,
    search => search.error
);

// Pagination selectors
export const selectSearchOffset = createSelector(
    selectSearchState,
    search => search.offset
);

export const selectSearchTotal = createSelector(
    selectSearchState,
    search => search.total
);

export const selectSearchHasMore = createSelector(
    selectSearchState,
    search => search.hasMore
);

// Load More selectors
export const selectLoadMoreStatus = createSelector(
    selectSearchState,
    search => search.loadMoreStatus
);

export const selectLoadMoreError = createSelector(
    selectSearchState,
    search => search.loadMoreError
);
