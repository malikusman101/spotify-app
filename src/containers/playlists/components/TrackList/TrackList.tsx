
import { FC, ReactElement } from "react";

import {
    Alert,
    Avatar,
    Box,
    CircularProgress,
    IconButton,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography
} from "@mui/material";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";

import { Track } from "../../types";

interface TrackListProps {
    tracks: Track[];
    isLoading: boolean;
    error?: string;
    isRemoving: boolean;
    onRemoveTrack: (trackUri: string) => void;
}

const trackTextColors = {
    primary: "#FFFFFF",
    secondary: "#B3B3B3"
};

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
    onRemoveTrack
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
                    p: 4
                }}
            >
                <CircularProgress size={24} aria-hidden="true" />
                <Typography sx={{ color: trackTextColors.primary }}>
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
            <Box sx={{ textAlign: "center", py: 5 }}>
                <Typography
                    variant="h6"
                    sx={{ color: trackTextColors.primary }}
                >
                    No tracks found
                </Typography>

                <Typography sx={{ color: trackTextColors.secondary }}>
                    This playlist doesn't contain any tracks yet.
                </Typography>
            </Box>
        );
    }

    return (
        <Box component="section" aria-label="Playlist tracks">

            {/* Mobile layout */}
            <Box
                sx={{
                    display: { xs: "flex", md: "none" },
                    flexDirection: "column",
                    gap: 1
                }}
            >
                {tracks.map((track, index) => (
                    <Paper
                        key={`${track.uri}-${index}`}
                        variant="outlined"
                        sx={{ p: 1.5 }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5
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
                                ♪
                            </Avatar>

                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        fontWeight: 600,
                                        color: trackTextColors.primary
                                    }}
                                    noWrap
                                >
                                    {track.name}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    sx={{ color: trackTextColors.secondary }}
                                    noWrap
                                >
                                    {track.artists.join(", ")}
                                </Typography>

                                <Typography
                                    variant="caption"
                                    sx={{ color: trackTextColors.secondary }}
                                    noWrap
                                >
                                    {track.albumName}
                                </Typography>
                            </Box>

                            <Typography
                                variant="body2"
                                sx={{
                                    color: trackTextColors.secondary,
                                    flexShrink: 0
                                }}
                            >
                                {formatDuration(track.durationMs)}
                            </Typography>

                            <Tooltip title={`Remove ${track.name} from playlist`}>
                                <span>
                                    <IconButton
                                        aria-label={`Remove ${track.name} from playlist`}
                                        onClick={() => onRemoveTrack(track.uri)}
                                        disabled={isRemoving}
                                        size="large"
                                        sx={{
                                            color: trackTextColors.secondary
                                        }}
                                    >
                                        <DeleteOutlineIcon />
                                    </IconButton>
                                </span>
                            </Tooltip>
                        </Box>
                    </Paper>
                ))}
            </Box>

            {/* Desktop and tablet layout */}
            <TableContainer
                sx={{ display: { xs: "none", md: "block" } }}
            >
                <Table aria-label="Playlist track list">
                    <TableHead>
                        <TableRow>
                            <TableCell
                                width="60px"
                                sx={{ color: trackTextColors.secondary }}
                            >
                                #
                            </TableCell>

                            <TableCell sx={{ color: trackTextColors.secondary }}>
                                Title
                            </TableCell>

                            <TableCell sx={{ color: trackTextColors.secondary }}>
                                Album
                            </TableCell>

                            <TableCell
                                align="right"
                                sx={{ color: trackTextColors.secondary }}
                            >
                                Duration
                            </TableCell>

                            <TableCell
                                align="right"
                                sx={{ color: trackTextColors.secondary }}
                            >
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {tracks.map((track, index) => (
                            <TableRow
                                key={`${track.uri}-${index}`}
                                hover
                            >
                                <TableCell
                                    sx={{ color: trackTextColors.secondary }}
                                >
                                    {index + 1}
                                </TableCell>

                                <TableCell>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 2
                                        }}
                                    >
                                        <Avatar
                                            variant="rounded"
                                            src={track.imageUrl ?? undefined}
                                            alt=""
                                            sx={{
                                                width: 44,
                                                height: 44
                                            }}
                                        >
                                            ♪
                                        </Avatar>

                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography
                                                sx={{
                                                    fontWeight: 600,
                                                    color: trackTextColors.primary
                                                }}
                                                noWrap
                                            >
                                                {track.name}
                                            </Typography>

                                            <Typography
                                                variant="body2"
                                                sx={{ color: trackTextColors.secondary }}
                                                noWrap
                                            >
                                                {track.artists.join(", ")}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </TableCell>

                                <TableCell sx={{ color: trackTextColors.secondary }}>
                                    {track.albumName}
                                </TableCell>

                                <TableCell
                                    align="right"
                                    sx={{ color: trackTextColors.secondary }}
                                >
                                    {formatDuration(track.durationMs)}
                                </TableCell>

                                <TableCell align="right">
                                    <Tooltip title={`Remove ${track.name} from playlist`}>
                                        <span>
                                            <IconButton
                                                aria-label={`Remove ${track.name} from playlist`}
                                                onClick={() => onRemoveTrack(track.uri)}
                                                disabled={isRemoving}
                                                sx={{
                                                    color: "error.main",
                                                    "&:hover": {
                                                        color: "error.dark",
                                                        backgroundColor: "action.hover"
                                                    }
                                                }}
                                            >
                                                <DeleteOutlineIcon />
                                            </IconButton>
                                        </span>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default TrackList;
