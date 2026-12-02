
import { FC, ReactElement } from "react";

import { Alert, Box, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";

import { AppDispatch } from "../../store/store";
import { RequestStatus } from "../../types/requests";

import {
    addTrack,
    selectPlaylist
} from "../playlists/slice";

import {
    selectAddTrackStatus,
    selectAddTrackError,
    selectSelectedPlaylistId
} from "../playlists/selectors";

import SearchBar from "./components/SearchBar/SearchBar";
import SearchResults from "./components/SearchResults/SearchResults";

import {
    searchTracks,
    loadMoreTracks
} from "./slice";

import {
    selectSearchQuery,
    selectSearchResults,
    selectSearchStatus,
    selectSearchError,
    selectSearchHasMore,
    selectLoadMoreStatus,
    selectLoadMoreError
} from "./selectors";

const SearchContainer: FC = (): ReactElement => {
    const dispatch = useDispatch<AppDispatch>();

    // Search state
    const query = useSelector(selectSearchQuery);
    const results = useSelector(selectSearchResults);
    const status = useSelector(selectSearchStatus);
    const error = useSelector(selectSearchError);

    // Pagination state
    const hasMore = useSelector(selectSearchHasMore);
    const loadMoreStatus = useSelector(selectLoadMoreStatus);
    const loadMoreError = useSelector(selectLoadMoreError);

    // Playlist state
    const selectedPlaylistId = useSelector(selectSelectedPlaylistId);
    const addTrackStatus = useSelector(selectAddTrackStatus);
    const addTrackError = useSelector(selectAddTrackError);

    const handleSearchChange = (value: string): void => {
        dispatch(searchTracks(value));
    };

    const handleLoadMore = (): void => {
        if (
            hasMore &&
            loadMoreStatus !== RequestStatus.PENDING
        ) {
            dispatch(loadMoreTracks());
        }
    };

    const handleAddTrack = (trackUri: string): void => {
        if (!selectedPlaylistId || addTrackStatus === RequestStatus.PENDING) {
            return;
        }

        dispatch(addTrack(trackUri));
    };

    return (
        <Box
            component="section"
            aria-labelledby="search-heading"
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2
            }}
        >
            <Typography
                id="search-heading"
                variant="h5"
                component="h2"
            >
                Search tracks
            </Typography>

            <SearchBar
                value={query}
                onChange={handleSearchChange}
            />

            {!selectedPlaylistId && (
                <Alert severity="info">
                    Select a playlist before adding tracks.
                </Alert>
            )}

            {addTrackStatus === RequestStatus.SUCCESS && (
                <Alert severity="success">
                    Track added to your playlist successfully.
                </Alert>
            )}

            {addTrackStatus === RequestStatus.ERROR && addTrackError && (
                <Alert severity="error">
                    {addTrackError}
                </Alert>
            )}

            <SearchResults
                tracks={results}
                isLoading={status === RequestStatus.PENDING}
                error={
                    status === RequestStatus.ERROR
                        ? error
                        : undefined
                }
                hasSearched={status === RequestStatus.SUCCESS}
                hasMore={hasMore}
                isLoadingMore={loadMoreStatus === RequestStatus.PENDING}
                loadMoreError={loadMoreError}
                onLoadMore={handleLoadMore}
                onAddTrack={handleAddTrack}
                isAddingTrack={addTrackStatus === RequestStatus.PENDING}
                canAddTracks={Boolean(selectedPlaylistId)}
            />
        </Box>
    );
};

export default SearchContainer;
