
import { FC, ReactElement, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Typography } from "@mui/material";

import { AppDispatch } from "../../store/store";
import { RequestStatus } from "../../types/requests";

import SearchContainer from "../search/SearchContainer";

import CreatePlaylistDialog from "./components/CreatePlaylistDialog/CreatePlaylistDialog";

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
    selectRemoveTrackError,
    selectCreatePlaylistStatus,
    selectCreatePlaylistError,
    selectRemovePlaylistStatus,
    selectRemovePlaylistError,
} from "./selectors";

import {
    removeTrack, selectPlaylist, createPlaylist, removePlaylist
} from "./slice";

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

    // Remove track state
    const removeTrackStatus = useSelector(selectRemoveTrackStatus);
    const removeTrackError = useSelector(selectRemoveTrackError);

    // create playlist 
    const createPlaylistStatus = useSelector(selectCreatePlaylistStatus);
    const createPlaylistError = useSelector(selectCreatePlaylistError);

    // remove playlist 
    const removePlaylistStatus = useSelector(selectRemovePlaylistStatus);
    const removePlaylistError = useSelector(selectRemovePlaylistError);

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

    useEffect(() => {
        if (createPlaylistStatus === RequestStatus.SUCCESS) {
            setIsCreateDialogOpen(false);
        }
    }, [createPlaylistStatus]);

    const handleSelectPlaylist = (playlistId: string): void => {
        dispatch(selectPlaylist(playlistId));
    };

    const handleRemoveTrack = (trackUri: string): void => {
        dispatch(removeTrack(trackUri));
    };

    const handleCreatePlaylist = (data: {
        name: string;
        description: string;
    }): void => {
        dispatch(createPlaylist(data));
    };

    const handleOpenCreateDialog = (): void => {
        setIsCreateDialogOpen(true);
    };

    const handleCloseCreateDialog = (): void => {
        setIsCreateDialogOpen(false);
    };

    const handleRemovePlaylist = (playlistId: string): void => {
        dispatch(removePlaylist(playlistId));
    };
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                minHeight: "100vh"
            }}
        >
            {/* Playlist sidebar */}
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
                    onCreatePlaylist={handleOpenCreateDialog}
                    onRemovePlaylist={handleRemovePlaylist}
                    isLoading={playlistsStatus === RequestStatus.PENDING}
                    error={
                        playlistsStatus === RequestStatus.ERROR
                            ? playlistsError
                            : undefined
                    }
                    isRemoving={
                        removePlaylistStatus === RequestStatus.PENDING
                    }
                    removeError={
                        removePlaylistStatus === RequestStatus.ERROR
                            ? removePlaylistError
                            : undefined
                    }
                    removeSucceeded={
                        removePlaylistStatus === RequestStatus.SUCCESS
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
                <Box sx={{ mb: 4 }}>
                    <SearchContainer />
                </Box>

                {!selectedPlaylist && (
                    <Box sx={{ textAlign: "center", py: 6 }}>
                        <Typography
                            variant="h5"
                            component="h1"
                            gutterBottom
                        >
                            Select a playlist
                        </Typography>

                        <Typography color="text.secondary">
                            Choose a playlist from your library to see its tracks.
                        </Typography>
                    </Box>
                )}

                {/* Selected playlist */}
                {selectedPlaylist && (
                    <>
                        <Box sx={{ mb: 3 }}>
                            <Typography
                                variant="h4"
                                component="h1"
                                gutterBottom
                            >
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

                        {/* Playlist tracks */}
                        <TrackList
                            tracks={tracks}
                            isLoading={
                                tracksStatus === RequestStatus.PENDING
                            }
                            error={
                                tracksStatus === RequestStatus.ERROR
                                    ? tracksError
                                    : removeTrackStatus === RequestStatus.ERROR
                                        ? removeTrackError
                                        : undefined
                            }
                            isRemoving={
                                removeTrackStatus === RequestStatus.PENDING
                            }
                            onRemoveTrack={handleRemoveTrack}
                        />
                    </>
                )}
            </Box>

            <CreatePlaylistDialog
                open={isCreateDialogOpen}
                isCreating={false}
                onClose={handleCloseCreateDialog}
                onSubmit={handleCreatePlaylist}
            />
        </Box>
    );
};

export default PlaylistScreen;
