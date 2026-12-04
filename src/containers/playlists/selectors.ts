import { createSelector } from "@reduxjs/toolkit";

import { RootState } from "../../store/store";
import { RequestStatus } from "../../types/requests";
import { Track, TrackSortField } from "./types";

const selectPlaylistsState = (state: RootState) => state.playlists

export const selectPlaylists = createSelector(
    selectPlaylistsState,
    (playlists) => {
        const hasLiveTracks =
            Boolean(playlists.selectedPlaylistId) &&
            playlists.tracksStatus === RequestStatus.SUCCESS;

        if (!hasLiveTracks) {
            return playlists.items;
        }

        return playlists.items.map((playlist) =>
            playlist.id === playlists.selectedPlaylistId
                ? { ...playlist, trackCount: playlists.tracks.length }
                : playlist
        );
    }
)

export const selectPlaylistsStatus = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.status
)

export const selectPlaylistsError = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.error
);

export const selectSelectedPlaylistId = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.selectedPlaylistId
);

export const selectSelectedPlaylist = createSelector(
    selectPlaylistsState,
    (playlists) =>
        playlists.items.find(
            (playlist) => playlist.id === playlists.selectedPlaylistId
        ) ?? null
);

export const selectPlaylistTracksStatus = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.tracksStatus
);

export const selectPlaylistTracks = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.tracks
);

export const selectPlaylistTracksError = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.tracksError
);

export const selectTrackSort = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.trackSort
);

const compareTracks = (
    firstTrack: Track,
    secondTrack: Track,
    field: TrackSortField
): number => {
    if (field === "durationMs") {
        return firstTrack.durationMs - secondTrack.durationMs;
    }

    const left =
        field === "artists"
            ? firstTrack.artists.join(", ")
            : firstTrack[field];

    const right =
        field === "artists"
            ? secondTrack.artists.join(", ")
            : secondTrack[field];

    return left.localeCompare(right, undefined, {
        numeric: true,
        sensitivity: "base"
    });
};

export const selectSortedPlaylistTracks = createSelector(
    selectPlaylistTracks,
    selectTrackSort,
    (tracks, { field, direction }) => {
        if (!field) {
            return tracks;
        }

        const sign = direction === "desc" ? -1 : 1;

        return [...tracks].sort((firstTrack, secondTrack) => sign * compareTracks(firstTrack, secondTrack, field));
    }
);

export const selectRemoveTrackStatus = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.removeTrackStatus
);

export const selectRemoveTrackError = createSelector(
    selectPlaylistsState,
    (playlists) => playlists.removeTrackError
);

export const selectAddTrackStatus = (state: RootState) =>
    state.playlists.addTrackStatus;

export const selectAddTrackError = (state: RootState) =>
    state.playlists.addTrackError;

export const selectCreatePlaylistStatus = (state: RootState) =>
    state.playlists.createPlaylistStatus;

export const selectCreatePlaylistError = (state: RootState) =>
    state.playlists.createPlaylistError;

export const selectRemovePlaylistStatus = (state: RootState) =>
    state.playlists.removePlaylistStatus;

export const selectRemovePlaylistError = (state: RootState) =>
    state.playlists.removePlaylistError;

export const selectUpdatePlaylistStatus = (state: RootState) =>
    state.playlists.updatePlaylistStatus;

export const selectUpdatePlaylistError = (state: RootState) =>
    state.playlists.updatePlaylistError;