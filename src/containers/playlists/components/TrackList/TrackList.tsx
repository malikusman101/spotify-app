
import { FC, ReactElement } from "react";

import {
    Alert,
    Avatar,
    Box,
    CircularProgress,
    IconButton,
    Paper,
    Tooltip,
    Typography
} from "@mui/material";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";

import { Track } from "../../types";

interface TrackListProps {
    tracks: Track[];
    isLoading: boolean;
    error?: string;
    isRemoving: boolean;
    onRemoveTrack: (trackUri: string) => void;
    onPlayTrack: (track: Track, index: number) => void;
}

const formatDuration = (durationMs: number): string => {
    if (!Number.isFinite(durationMs) || durationMs < 0) {
        return "--:--";
    }

    const totalSeconds = Math.floor(durationMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

const TrackList: FC<TrackListProps> = ({
    tracks,
    isLoading,
    error,
    isRemoving,
    onRemoveTrack,
    onPlayTrack
}): ReactElement => {
    if (isLoading) {
        return (
            <Box
                role="status"
                aria-live="polite"
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 2,
                    p: 3
                }}
            >
                <CircularProgress size={24} aria-hidden="true" />
                <Typography color="text.secondary">
                    Loading tracks...
                </Typography>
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

    if (tracks.length === 0) {
        return (
            <Box
                sx={{
                    textAlign: "center",
                    py: 4,
                    px: 2
                }}
            >
                <Typography variant="h6" gutterBottom>
                    No tracks found
                </Typography>

                <Typography color="text.secondary" variant="body2">
                    This playlist doesn't contain any tracks yet.
                </Typography>
            </Box>
        );
    }

    return (
        <Box
            component="section"
            aria-label="Playlist tracks"
            sx={{
                width: "100%",
                minWidth: 0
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
                {tracks.map((track, index) => (
                    <Box
                        component="li"
                        key={`${track.uri}-${index}`}
                    >
                        <Paper
                            variant="outlined"
                            sx={{
                                width: "100%",
                                minWidth: 0,
                                boxSizing: "border-box",
                                p: { xs: 1, sm: 1.25 },
                                borderColor: "divider",
                                transition: "background-color 150ms ease",
                                "&:hover": {
                                    bgcolor: "action.hover"
                                }
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                    minWidth: 0
                                }}
                            >
                                {/* Album artwork */}
                                <Avatar
                                    variant="rounded"
                                    src={track.imageUrl ?? undefined}
                                    alt=""
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        flexShrink: 0,
                                        bgcolor: "action.selected"
                                    }}
                                >
                                    ♪
                                </Avatar>

                                {/* Track information */}
                                <Box
                                    sx={{
                                        flex: 1,
                                        minWidth: 0,
                                        overflow: "hidden"
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            fontWeight: 600,
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap"
                                        }}
                                        title={track.name}
                                    >
                                        {track.name}
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{
                                            display: "block",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap"
                                        }}
                                        title={track.artists.join(", ")}
                                    >
                                        {track.artists.join(", ")}
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{
                                            display: "block",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap"
                                        }}
                                        title={track.albumName}
                                    >
                                        {track.albumName}
                                    </Typography>
                                </Box>

                                {/* Duration and playback actions */}
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        flexShrink: 0,
                                        gap: 0.25
                                    }}
                                >
                                    <Tooltip title={`Play ${track.name}`}>
                                        <IconButton
                                            aria-label={`Play ${track.name}`}
                                            onClick={() =>
                                                onPlayTrack(track, index)
                                            }
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                flexShrink: 0,
                                                color: "text.secondary",
                                                "&:hover": {
                                                    color: "primary.main",
                                                    bgcolor: "action.hover"
                                                }
                                            }}
                                        >
                                            <PlayArrowIcon />
                                        </IconButton>
                                    </Tooltip>

                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{
                                            fontVariantNumeric: "tabular-nums"
                                        }}
                                    >
                                        {formatDuration(track.durationMs)}
                                    </Typography>

                                    <Tooltip
                                        title={`Remove ${track.name} from playlist`}
                                    >
                                        <span>
                                            <IconButton
                                                aria-label={`Remove ${track.name} from playlist`}
                                                onClick={() =>
                                                    onRemoveTrack(track.uri)
                                                }
                                                disabled={isRemoving}
                                                sx={{
                                                    width: 44,
                                                    height: 44,
                                                    flexShrink: 0,
                                                    color: "text.secondary",
                                                    "&:hover": {
                                                        color: "error.main",
                                                        bgcolor: "action.hover"
                                                    }
                                                }}
                                            >
                                                <DeleteOutlineIcon />
                                            </IconButton>
                                        </span>
                                    </Tooltip>
                                </Box>
                            </Box>
                        </Paper>
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

export default TrackList;
