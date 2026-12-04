import { FC, ReactElement } from "react";


import { Playlist, Track } from "../../types";
import TrackList from "../TrackList/TrackList";

import { Box, Typography, IconButton, Tooltip } from "@mui/material";
import { EditOutlined } from "@mui/icons-material";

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
    isPlaying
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
                    alignItems: "center",
                    gap: 1,
                    minWidth: 0
                }}
            >
                <Typography
                    id="selected-playlist-heading"
                    variant="h5"
                    component="h2"
                    sx={{ overflowWrap: "anywhere" }}
                >
                    {playlist.name}
                </Typography>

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