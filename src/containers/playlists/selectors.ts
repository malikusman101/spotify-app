import { createSelector } from "@reduxjs/toolkit";

import { RootState } from "../../store/store";

const selectPlaylistsState = (state: RootState) => state.playlists

export const selectPlaylists = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.items
)

export const selectPlaylistsStatus = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.status
)

export const selectPlaylistsError = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.error
);