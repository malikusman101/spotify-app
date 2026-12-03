
import { FC, ReactElement } from "react";

import {
    Alert,
    Box,
    IconButton,
    Slider,
    Typography
} from "@mui/material";

import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import SkipPreviousIcon from "@mui/icons-material/SkipPrevious";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";

import { Track } from "../../../playlists/types";

interface PlayerBarProps {
    currentTrack: Track | null;
    isPlaying: boolean;
    positionMs: number;
    durationMs: number;
    volume: number;
    isReady: boolean;
    error?: string;
    onPlayPause: () => void;
    onNext: () => void;
    onPrevious: () => void;
    onSeek: (positionMs: number) => void;
    onVolumeChange: (volume: number) => void;
}

const formatTime = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

const PlayerBar: FC<PlayerBarProps> = ({
    currentTrack,
    isPlaying,
    positionMs,
    durationMs,
    volume,
    isReady,
    error,
    onPlayPause,
    onNext,
    onPrevious,
    onSeek,
    onVolumeChange
}): ReactElement => {
    const hasTrack = Boolean(currentTrack);

    const safeDuration = Math.max(0, durationMs);
    const safePosition = Math.min(
        Math.max(0, positionMs),
        safeDuration
    );

    return (
        <Box
            component="section"
            aria-label="Music player"
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 1,
                px: { xs: 2, md: 3 },
                py: 1.5
            }}
        >
            {error && (
                <Alert severity="error" role="alert">
                    {error}
                </Alert>
            )}

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "minmax(0, 1fr) auto",
                        md: "minmax(180px, 1fr) minmax(240px, 1.5fr) minmax(120px, 1fr)"
                    },
                    alignItems: "center",
                    gap: { xs: 2, md: 3 }
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        minWidth: 0
                    }}
                >
                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            flexShrink: 0,
                            borderRadius: 1,
                            overflow: "hidden",
                            bgcolor: "action.selected",
                            display: "grid",
                            placeItems: "center"
                        }}
                    >
                        {currentTrack?.imageUrl ? (
                            <Box
                                component="img"
                                src={currentTrack.imageUrl}
                                alt=""
                                sx={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover"
                                }}
                            />
                        ) : (
                            <VolumeUpIcon color="action" />
                        )}
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            variant="body2"
                            noWrap
                            sx={{ fontWeight: 600 }}
                        >
                            {currentTrack?.name ?? "Nothing playing"}
                        </Typography>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            noWrap
                            sx={{ display: "block" }}
                        >
                            {currentTrack?.artists.join(", ") ??
                                "Choose a track to get started"}
                        </Typography>
                    </Box>
                </Box>

                <Box
                    sx={{
                        gridColumn: {
                            xs: "1 / -1",
                            md: "auto"
                        },
                        gridRow: {
                            xs: 2,
                            md: 1
                        },
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        minWidth: 0,
                        width: "100%"
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 1
                        }}
                    >
                        <IconButton
                            aria-label="Previous track"
                            onClick={onPrevious}
                            disabled={!isReady || !hasTrack}
                        >
                            <SkipPreviousIcon />
                        </IconButton>

                        <IconButton
                            aria-label={
                                isPlaying
                                    ? "Pause playback"
                                    : "Resume playback"
                            }
                            onClick={onPlayPause}
                            disabled={!isReady || !hasTrack}
                            sx={{
                                bgcolor: "primary.main",
                                color: "primary.contrastText",
                                "&:hover": {
                                    bgcolor: "primary.dark"
                                },
                                "&.Mui-disabled": {
                                    bgcolor: "action.disabledBackground"
                                }
                            }}
                        >
                            {isPlaying ? (
                                <PauseIcon />
                            ) : (
                                <PlayArrowIcon />
                            )}
                        </IconButton>

                        <IconButton
                            aria-label="Next track"
                            onClick={onNext}
                            disabled={!isReady || !hasTrack}
                        >
                            <SkipNextIcon />
                        </IconButton>
                    </Box>

                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            width: "100%"
                        }}
                    >
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ minWidth: 36, textAlign: "right" }}
                        >
                            {formatTime(safePosition)}
                        </Typography>

                        <Slider
                            aria-label="Playback position"
                            size="small"
                            min={0}
                            max={safeDuration || 1}
                            value={safePosition}
                            onChange={(_, value) => {
                                if (typeof value === "number") {
                                    onSeek(value);
                                }
                            }}
                            disabled={
                                !isReady ||
                                !hasTrack ||
                                !safeDuration
                            }
                        />

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ minWidth: 36 }}
                        >
                            {formatTime(safeDuration)}
                        </Typography>
                    </Box>
                </Box>

                {/* Volume */}
                <Box
                    sx={{
                        display: { xs: "none", md: "flex" },
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: 1
                    }}
                >
                    <VolumeUpIcon
                        fontSize="small"
                        color="action"
                    />

                    <Slider
                        aria-label="Volume"
                        size="small"
                        min={0}
                        max={100}
                        value={volume}
                        onChange={(_, value) => {
                            if (typeof value === "number") {
                                onVolumeChange(value);
                            }
                        }}
                        disabled={!isReady}
                        sx={{ maxWidth: 120 }}
                    />
                </Box>
            </Box>

            {!isReady && (
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ textAlign: "center" }}
                >
                    Connecting to Spotify player…
                </Typography>
            )}
        </Box>
    );
};

export default PlayerBar;
