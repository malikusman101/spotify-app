
import { FC, ReactElement } from "react";
import { Box, Typography } from "@mui/material";

import { Playlist, Track } from "../../types";
import TrackList from "../TrackList/TrackList";

interface SelectedPlaylistPanelProps {
    playlist: Playlist | null;
    tracks: Track[];
    isLoading: boolean;
    error?: string;
    isRemoving: boolean;
    onRemoveTrack: (trackUri: string) => void;
    onPlayTrack: (track: Track, index: number) => void;
}

const SelectedPlaylistPanel: FC<SelectedPlaylistPanelProps> = ({
    playlist,
    tracks,
    isLoading,
    error,
    isRemoving,
    onRemoveTrack,
    onPlayTrack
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
            <Box>
                <Typography
                    id="selected-playlist-heading"
                    variant="h5"
                    component="h2"
                    sx={{ overflowWrap: "anywhere" }}
                >
                    {playlist.name}
                </Typography>

                {playlist.description && (
                    <Typography
                        color="text.secondary"
                        variant="body2"
                        sx={{ mt: 0.5, overflowWrap: "anywhere" }}
                    >
                        {playlist.description}
                    </Typography>
                )}

                <Typography
                    color="text.secondary"
                    variant="body2"
                    sx={{ mt: 1 }}
                >
                    {playlist.trackCount} tracks
                </Typography>
            </Box>

            <TrackList
                tracks={tracks}
                isLoading={isLoading}
                error={error}
                isRemoving={isRemoving}
                onRemoveTrack={onRemoveTrack}
                onPlayTrack={onPlayTrack}
            />
        </Box>
    );
};

export default SelectedPlaylistPanel;
