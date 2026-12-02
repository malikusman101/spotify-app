
import { FC, ReactElement } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Typography } from "@mui/material";

import { AppDispatch } from "../../store/store";
import { RequestStatus } from "../../types/requests";

import {
    selectPlaylists,
    selectPlaylistsStatus,
    selectPlaylistsError,
    selectSelectedPlaylistId,
    selectSelectedPlaylist,
    selectPlaylistTracks,
    selectPlaylistTracksStatus,
    selectPlaylistTracksError,

    selectRemoveTrackStatus,
    selectRemoveTrackError
} from "./selectors";

import { removeTrack, selectPlaylist } from "./slice";

import PlaylistSidebar from "./components/PlaylistSidebar";
import TrackList from "./components/TrackList/TrackList";

const PlaylistScreen: FC = (): ReactElement => {
    const dispatch = useDispatch<AppDispatch>();

    // Playlist collection state
    const playlists = useSelector(selectPlaylists);
    const playlistsStatus = useSelector(selectPlaylistsStatus);
    const playlistsError = useSelector(selectPlaylistsError);

    // Selected playlist state
    const selectedPlaylistId = useSelector(selectSelectedPlaylistId);
    const selectedPlaylist = useSelector(selectSelectedPlaylist);

    // Selected playlist tracks state
    const tracks = useSelector(selectPlaylistTracks);
    const tracksStatus = useSelector(selectPlaylistTracksStatus);
    const tracksError = useSelector(selectPlaylistTracksError);
    
    const removeTrackStatus = useSelector(selectRemoveTrackStatus);
    const removeTrackError = useSelector(selectRemoveTrackError);



    const handleSelectPlaylist = (playlistId: string): void => {
        dispatch(selectPlaylist(playlistId));
    };

    const handleRemoveTrack = (trackUri: string): void => {
        dispatch(removeTrack(trackUri));
    };

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                minHeight: "100vh"
            }}
        >
            <Box
                component="aside"
                sx={{
                    width: { xs: "100%", md: 280 },
                    flexShrink: 0,
                    borderRight: { xs: "none", md: 1 },
                    borderBottom: { xs: 1, md: "none" },
                    borderColor: "divider"
                }}
            >
                <PlaylistSidebar
                    playlists={playlists}
                    selectedPlaylistId={selectedPlaylistId}
                    onSelectPlaylist={handleSelectPlaylist}
                    isLoading={playlistsStatus === RequestStatus.PENDING}
                    error={
                        playlistsStatus === RequestStatus.ERROR
                            ? playlistsError
                            : undefined
                    }
                />
            </Box>

            <Box
                component="main"
                sx={{
                    flex: 1,
                    minWidth: 0,
                    p: { xs: 2, sm: 3, md: 4 }
                }}
            >
                {!selectedPlaylist && (
                    <Box sx={{ textAlign: "center", py: 6 }}>
                        <Typography variant="h5" component="h1" gutterBottom>
                            Select a playlist
                        </Typography>

                        <Typography color="text.secondary">
                            Choose a playlist from your library to see its tracks.
                        </Typography>
                    </Box>
                )}

                {selectedPlaylist && (
                    <>
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="h4" component="h1" gutterBottom>
                                {selectedPlaylist.name}
                            </Typography>

                            {selectedPlaylist.description && (
                                <Typography color="text.secondary">
                                    {selectedPlaylist.description}
                                </Typography>
                            )}

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mt: 1 }}
                            >
                                {selectedPlaylist.trackCount} tracks
                            </Typography>
                        </Box>

                        <TrackList
                            tracks={tracks}
                            isLoading={tracksStatus === RequestStatus.PENDING}
                            error={
                                tracksStatus === RequestStatus.ERROR
                                    ? tracksError
                                    : removeTrackStatus === RequestStatus.ERROR
                                        ? removeTrackError
                                        : undefined
                            }
                            isRemoving={removeTrackStatus === RequestStatus.PENDING}
                            onRemoveTrack={handleRemoveTrack}
                        />
                    </>
                )}
            </Box>
        </Box>
    );
};

export default PlaylistScreen;
