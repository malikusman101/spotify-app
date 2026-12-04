
import { FC, ReactElement } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    Paper,
    Typography
} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";

import { Track } from "../../../playlists/types";
import PauseIcon from "@mui/icons-material/Pause";

interface SearchResultsProps {
    tracks: Track[];
    isLoading: boolean;
    error?: string;
    hasSearched: boolean;

    // Pagination
    hasMore: boolean;
    isLoadingMore: boolean;
    loadMoreError?: string;
    onLoadMore: () => void;

    // Adding tracks
    onAddTrack: (trackUri: string) => void;
    isAddingTrack: boolean;
    canAddTracks: boolean;

    // Playback
    onPlayTrack: (track: Track, index: number) => void;
    isPlaying: boolean;
    currentlyPlayingUri: string | null;
}

const SearchResults: FC<SearchResultsProps> = ({
    tracks,
    isLoading,
    error,
    hasSearched,
    hasMore,
    isLoadingMore,
    loadMoreError,
    onLoadMore,
    onAddTrack,
    isAddingTrack,
    canAddTracks,
    onPlayTrack,
    isPlaying,
    currentlyPlayingUri
}): ReactElement => {
    if (isLoading) {
        return (
            <Box
                role="status"
                aria-live="polite"
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    py: 4
                }}
            >
                <CircularProgress aria-label="Searching tracks" />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity="error" role="alert">
                {error}
            </Alert>
        );
    }

    if (!hasSearched) {
        return (
            <Typography color="text.secondary">
                Search for a track to see results.
            </Typography>
        );
    }

    if (tracks.length === 0) {
        return (
            <Typography color="text.secondary">
                No tracks found. Try another search.
            </Typography>
        );
    }


    return (
        <Box
            component="section"
            aria-label="Track search results"
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2
            }}
        >
            <Box
                component="ul"
                sx={{
                    listStyle: "none",
                    p: 0,
                    m: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: 1
                }}
            >
                {tracks.map((track, index) => {
                    const isCurrentTrack =
                        track.uri === currentlyPlayingUri;

                    const isCurrentTrackPlaying =
                        isCurrentTrack && isPlaying;

                    return (
                        <Paper
                            component="li"
                            key={`${track.uri}-${index}`}
                            elevation={1}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                                p: 2,
                                minWidth: 0
                            }}
                        >
                            <Avatar
                                variant="rounded"
                                src={track.imageUrl ?? undefined}
                                alt=""
                                sx={{
                                    width: 52,
                                    height: 52,
                                    flexShrink: 0
                                }}
                            >
                                {track.name.charAt(0)}
                            </Avatar>

                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                <Typography
                                    variant="body1"
                                    sx={{ fontWeight: 600 }}
                                    noWrap
                                >
                                    {track.name}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    noWrap
                                >
                                    {track.artists.join(", ")}
                                </Typography>

                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    noWrap
                                >
                                    {track.albumName}
                                </Typography>
                            </Box>

                            <Tooltip
                                title={
                                    isCurrentTrackPlaying
                                        ? `Pause ${track.name}`
                                        : `Play ${track.name}`
                                }
                            >
                                <IconButton
                                    aria-label={
                                        isCurrentTrackPlaying
                                            ? `Pause ${track.name}`
                                            : `Play ${track.name}`
                                    }
                                    onClick={() =>
                                        onPlayTrack(track, index)
                                    }
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        flexShrink: 0,
                                        color: isCurrentTrack
                                            ? "primary.main"
                                            : "text.secondary",
                                        "&:hover": {
                                            color: "primary.main",
                                            bgcolor: "action.hover"
                                        }
                                    }}
                                >
                                    {isCurrentTrackPlaying ? (
                                        <PauseIcon />
                                    ) : (
                                        <PlayArrowIcon />
                                    )}
                                </IconButton>
                            </Tooltip>

                            <Button
                                variant="contained"
                                size="small"
                                onClick={() => onAddTrack(track.uri)}
                                disabled={!canAddTracks || isAddingTrack}
                                aria-label={`Add ${track.name} to selected playlist`}
                                sx={{
                                    flexShrink: 0,
                                    minWidth: 64
                                }}
                            >
                                {isAddingTrack ? (
                                    <CircularProgress
                                        size={18}
                                        color="inherit"
                                        aria-label="Adding track"
                                    />
                                ) : (
                                    "Add"
                                )}
                            </Button>
                        </Paper>
                    )
                })}
            </Box>

            {loadMoreError && (
                <Alert severity="error" role="alert">
                    {loadMoreError}
                </Alert>
            )}

            {hasMore && (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center"
                    }}
                >
                    <Button
                        variant="outlined"
                        onClick={onLoadMore}
                        disabled={isLoadingMore}
                        aria-label="Load more search results"
                    >
                        {isLoadingMore ? (
                            <>
                                <CircularProgress
                                    size={18}
                                    sx={{ mr: 1 }}
                                    aria-label="Loading more tracks"
                                />
                                Loading...
                            </>
                        ) : (
                            "Load more"
                        )}
                    </Button>
                </Box>
            )}

            {!hasMore && tracks.length > 0 && (
                <Typography
                    color="text.secondary"
                    variant="body2"
                    sx={{ textAlign: "center" }}
                >
                    You've reached the end of the search results.
                </Typography>
            )}
        </Box>
    );
};

export default SearchResults;
