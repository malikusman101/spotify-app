import { FC, ReactElement } from "react";


import { Playlist, Track, TrackSort, TrackSortField } from "../../types";
import TrackList from "../TrackList/TrackList";

import {
    Alert,
    Avatar,
    Box,
    Divider,
    Typography,
    IconButton,
    Tooltip,
    TextField,
    MenuItem
} from "@mui/material";
import { EditOutlined, QueueMusicOutlined } from "@mui/icons-material";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

const formatTotalDuration = (totalMs: number): string => {
    const totalMinutes = Math.round(totalMs / 60000);

    if (totalMinutes < 1) {
        return "under a minute";
    }

    if (totalMinutes < 60) {
        return `${totalMinutes} min`;
    }

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return minutes > 0 ? `${hours} hr ${minutes} min` : `${hours} hr`;
};

const SORT_FIELDS: { value: TrackSortField | ""; label: string }[] = [
    { value: "", label: "Playlist order" },
    { value: "name", label: "Title" },
    { value: "artists", label: "Artist" },
    { value: "albumName", label: "Album" },
    { value: "durationMs", label: "Duration" }
];

interface SelectedPlaylistPanelProps {
    playlist: Playlist | null;
    tracks: Track[];
    isLoading: boolean;
    error?: string;
    isRemoving: boolean;
    onRemoveTrack: (trackUri: string) => void;
    onPlayTrack: (track: Track, index: number) => void;
    onEditPlaylist: () => void;
    currentlyPlayingUri: string | null;
    isPlaying: boolean;
    sort: TrackSort;
    onSortChange: (sort: TrackSort) => void;
    notice?: { severity: "success" | "error"; message: string };
}

const SelectedPlaylistPanel: FC<SelectedPlaylistPanelProps> = ({
    playlist,
    tracks,
    isLoading,
    error,
    isRemoving,
    onRemoveTrack,
    onPlayTrack,
    onEditPlaylist,
    currentlyPlayingUri,
    isPlaying,
    sort,
    onSortChange,
    notice
}): ReactElement => {
    if (!playlist) {
        return (
            <Box
                component="section"
                aria-labelledby="selected-playlist-heading"
                sx={{
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    textAlign: "center",
                    minHeight: 220,
                    p: 3
                }}
            >
                <Typography
                    id="selected-playlist-heading"
                    variant="h6"
                    component="h2"
                    gutterBottom
                >
                    No playlist selected
                </Typography>

                <Typography color="text.secondary">
                    Select a playlist from your library to see its tracks.
                </Typography>
            </Box>
        );
    }

    const totalDurationMs = tracks.reduce(
        (total, track) => total + track.durationMs,
        0
    );

    const clampLines = {
        display: "-webkit-box",
        WebkitBoxOrient: "vertical" as const,
        overflow: "hidden",
        overflowWrap: "anywhere" as const
    };

    return (
        <Box
            component="section"
            aria-labelledby="selected-playlist-heading"
            sx={{
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                gap: 2
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: { xs: 1.5, sm: 2 },
                    minWidth: 0
                }}
            >
                <Avatar
                    variant="rounded"
                    src={playlist.imageUrl ?? undefined}
                    alt=""
                    sx={{
                        width: { xs: 56, sm: 72 },
                        height: { xs: 56, sm: 72 },
                        flexShrink: 0,
                        bgcolor: "action.selected",
                        color: "text.secondary"
                    }}
                >
                    <QueueMusicOutlined />
                </Avatar>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        id="selected-playlist-heading"
                        variant="h6"
                        component="h2"
                        sx={{
                            fontWeight: 700,
                            lineHeight: 1.25,
                            WebkitLineClamp: 2,
                            ...clampLines
                        }}
                    >
                        {playlist.name}
                    </Typography>

                    {playlist.description ? (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.5, WebkitLineClamp: 2, ...clampLines }}
                        >
                            {playlist.description}
                        </Typography>
                    ) : (
                        <Typography
                            variant="body2"
                            color="text.disabled"
                            sx={{ mt: 0.5, fontStyle: "italic" }}
                        >
                            No description yet
                        </Typography>
                    )}

                    {!isLoading && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", mt: 0.75 }}
                        >
                            {tracks.length}
                            {tracks.length === 1 ? " track" : " tracks"}
                            {tracks.length > 0 &&
                                ` · ${formatTotalDuration(totalDurationMs)}`}
                        </Typography>
                    )}
                </Box>

                <Tooltip title="Edit playlist">
                    <IconButton
                        aria-label={`Edit ${playlist.name}`}
                        onClick={onEditPlaylist}
                        size="small"
                        sx={{ flexShrink: 0 }}
                    >
                        <EditOutlined fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>

            {notice && (
                <Alert
                    severity={notice.severity}
                    role={notice.severity === "error" ? "alert" : "status"}
                    sx={{ flexShrink: 0 }}
                >
                    {notice.message}
                </Alert>
            )}

            <Divider />

            {tracks.length > 0 && (
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: 0
                    }}
                >
                    <TextField
                        select
                        size="small"
                        label="Sort by"
                        value={sort.field ?? ""}
                        onChange={(event) =>
                            onSortChange({
                                field:
                                    (event.target.value as TrackSortField | "") ||
                                    null,
                                direction: sort.direction
                            })
                        }
                        sx={{ minWidth: 150 }}
                    >
                        {SORT_FIELDS.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                                {option.label}
                            </MenuItem>
                        ))}
                    </TextField>

                    <Tooltip
                        title={
                            sort.direction === "asc"
                                ? "Sort descending"
                                : "Sort ascending"
                        }
                    >
                        <span>
                            <IconButton
                                aria-label={
                                    sort.direction === "asc"
                                        ? "Sort descending"
                                        : "Sort ascending"
                                }
                                disabled={!sort.field}
                                onClick={() =>
                                    onSortChange({
                                        field: sort.field,
                                        direction:
                                            sort.direction === "asc"
                                                ? "desc"
                                                : "asc"
                                    })
                                }
                            >
                                {sort.direction === "asc" ? (
                                    <ArrowUpwardIcon fontSize="small" />
                                ) : (
                                    <ArrowDownwardIcon fontSize="small" />
                                )}
                            </IconButton>
                        </span>
                    </Tooltip>
                </Box>
            )}

            <TrackList
                tracks={tracks}
                isLoading={isLoading}
                error={error}
                isRemoving={isRemoving}
                onRemoveTrack={onRemoveTrack}
                onPlayTrack={onPlayTrack}
                currentlyPlayingUri={currentlyPlayingUri}
                isPlaying={isPlaying}
            />
        </Box>
    );
};

export default SelectedPlaylistPanel;