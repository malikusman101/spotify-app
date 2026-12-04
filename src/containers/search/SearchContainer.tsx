
import { FC, ReactElement } from "react";
import { Alert, Box, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";

import { AppDispatch } from "../../store/store";
import { RequestStatus } from "../../types/requests";
import { hiddenScrollbar } from "../../theme/theme";
import { Track } from "../playlists/types";
import { pausePlayback, playTrackFromQueue, resumePlayback } from "../player/slice";

import { addTrack } from "../playlists/slice";

import {
    selectAddTrackStatus,
    selectAddTrackError,
    selectSelectedPlaylistId,
    selectPlaylistTracks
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
import { selectCurrentTrack, selectIsPlaying } from "../player/selectors";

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

    const currentlyPlayingTrack = useSelector(selectCurrentTrack);
    const isPlaying = useSelector(selectIsPlaying);
    const tracks = useSelector(selectPlaylistTracks);


    const currentlyPlayingUri = currentlyPlayingTrack?.uri ?? null;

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
        if (
            !selectedPlaylistId ||
            addTrackStatus === RequestStatus.PENDING
        ) {
            return;
        }

        dispatch(addTrack(trackUri));
    };

    const handlePlayTrack = (track: Track, index: number): void => {
        if (currentlyPlayingUri === track.uri) {
            if (isPlaying) {
                dispatch(pausePlayback());
            } else {
                dispatch(resumePlayback());
            }

            return;
        }

        dispatch(
            playTrackFromQueue({
                track,
                queue: tracks,
                currentIndex: index
            })
        );
    };

    return (
        <Box
            component="section"
            aria-labelledby="search-heading"
            sx={{
                display: "flex",
                flexDirection: "column",
                height: { xs: "auto", lg: "100%" },
                minHeight: 0,
                minWidth: 0,
                gap: 2
            }}
        >
            <Typography
                id="search-heading"
                variant="h5"
                component="h2"
                sx={{ flexShrink: 0 }}
            >
                Search tracks
            </Typography>

            <Box sx={{ flexShrink: 0 }}>
                <SearchBar
                    value={query}
                    onChange={handleSearchChange}
                />
            </Box>

            {!selectedPlaylistId && (
                <Alert severity="info" sx={{ flexShrink: 0 }}>
                    Select a playlist before adding tracks.
                </Alert>
            )}

            {addTrackStatus === RequestStatus.SUCCESS && (
                <Alert severity="success" sx={{ flexShrink: 0 }}>
                    Track added to your playlist successfully.
                </Alert>
            )}

            {addTrackStatus === RequestStatus.ERROR && addTrackError && (
                <Alert severity="error" sx={{ flexShrink: 0 }}>
                    {addTrackError}
                </Alert>
            )}

            <Box
                sx={{
                    flex: { xs: "0 0 auto", lg: 1 },
                    minHeight: 0,
                    minWidth: 0,
                    overflowY: { xs: "visible", lg: "auto" },
                    overflowX: "hidden",
                    overscrollBehavior: { xs: "auto", lg: "contain" },
                    ...hiddenScrollbar
                }}
            >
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
                    isLoadingMore={
                        loadMoreStatus === RequestStatus.PENDING
                    }
                    loadMoreError={loadMoreError}
                    onLoadMore={handleLoadMore}
                    onAddTrack={handleAddTrack}
                    onPlayTrack={handlePlayTrack}
                    isAddingTrack={
                        addTrackStatus === RequestStatus.PENDING
                    }
                    canAddTracks={Boolean(selectedPlaylistId)}
                    isPlaying={isPlaying}
                    currentlyPlayingUri={currentlyPlayingUri}
                />
            </Box>
        </Box>
    );
};

export default SearchContainer;
