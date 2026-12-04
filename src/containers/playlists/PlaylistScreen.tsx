
import { FC, ReactElement, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    Box,
    Button,
    Drawer
} from "@mui/material";

import LibraryMusicIcon from "@mui/icons-material/LibraryMusic";

import { AppDispatch } from "../../store/store";
import { RequestStatus } from "../../types/requests";
import { hiddenScrollbar } from "../../theme/theme";

import SearchContainer from "../search/SearchContainer";

import CreatePlaylistDialog from "./components/CreatePlaylistDialog/CreatePlaylistDialog";
import PlaylistSidebar from "./components/PlaylistSidebar";
import SelectedPlaylistPanel from "./components/SelectedPlaylistPanel/SelectedPlaylistPanel";

import { playTrackFromQueue } from "../player/slice";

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
    selectRemovePlaylistStatus,
    selectRemovePlaylistError
} from "./selectors";

import {
    removeTrack,
    selectPlaylist,
    createPlaylist,
    removePlaylist
} from "./slice";

import { Track } from "./types";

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

    // Create playlist state
    const createPlaylistStatus = useSelector(selectCreatePlaylistStatus);

    // Remove playlist state
    const removePlaylistStatus = useSelector(selectRemovePlaylistStatus);
    const removePlaylistError = useSelector(selectRemovePlaylistError);

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isLibraryDrawerOpen, setIsLibraryDrawerOpen] = useState(false);

    // Close the create dialog after successful creation
    useEffect(() => {
        if (createPlaylistStatus === RequestStatus.SUCCESS) {
            setIsCreateDialogOpen(false);
        }
    }, [createPlaylistStatus]);

    const handleSelectPlaylist = (playlistId: string): void => {
        dispatch(selectPlaylist(playlistId));
        setIsLibraryDrawerOpen(false);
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

    const handleRemovePlaylist = (playlistId: string): void => {
        dispatch(removePlaylist(playlistId));
    };

    // Dialog and drawer handlers
    const handleOpenCreateDialog = (): void => {
        setIsCreateDialogOpen(true);
    };

    const handleCloseCreateDialog = (): void => {
        setIsCreateDialogOpen(false);
    };

    const handleOpenLibraryDrawer = (): void => {
        setIsLibraryDrawerOpen(true);
    };

    const handleCloseLibraryDrawer = (): void => {
        setIsLibraryDrawerOpen(false);
    };

    const handlePlayTrack = (track: Track, index: number): void => {
        dispatch(
            playTrackFromQueue({
                track,
                queue: tracks,
                currentIndex: index
            })
        );
    };

    const sidebar = (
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
            isRemoving={removePlaylistStatus === RequestStatus.PENDING}
            removeError={
                removePlaylistStatus === RequestStatus.ERROR
                    ? removePlaylistError
                    : undefined
            }
            removeSucceeded={
                removePlaylistStatus === RequestStatus.SUCCESS
            }
        />
    );

    return (
        <Box
            component="section"
            aria-label="Music workspace"
            sx={{
                width: "100%",
                minWidth: 0,
                height: {
                    xs: "auto",
                    md: "calc(100dvh - 64px - var(--player-height, 96px))"
                },
                minHeight: {
                    xs: "auto",
                    md: 0
                },
                p: { xs: 2, sm: 3, lg: 3 },
                boxSizing: "border-box"
            }}
        >
            <Box
                sx={{
                    display: { xs: "flex", md: "none" },
                    mb: 2
                }}
            >
                <Button
                    variant="outlined"
                    startIcon={<LibraryMusicIcon />}
                    onClick={handleOpenLibraryDrawer}
                    aria-haspopup="dialog"
                    aria-expanded={isLibraryDrawerOpen}
                    sx={{ minHeight: 44 }}
                >
                    Your library
                </Button>
            </Box>

            <Drawer
                anchor="left"
                variant="temporary"
                open={isLibraryDrawerOpen}
                onClose={handleCloseLibraryDrawer}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: "block", md: "none" },
                    "& .MuiDrawer-paper": {
                        width: "min(320px, 85vw)",
                        bgcolor: "background.paper",
                        borderRight: 1,
                        borderColor: "divider"
                    }
                }}
            >
                {sidebar}
            </Drawer>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "minmax(0, 1fr)",
                        md: "260px minmax(0, 1fr)",
                        lg: "260px minmax(0, 1fr) minmax(320px, 380px)"
                    },
                    alignItems: "stretch",
                    gap: { xs: 3, md: 2, lg: 3 },
                    minWidth: 0,
                    height: {
                        xs: "auto",
                        md: "100%"
                    },
                    minHeight: 0
                }}
            >
                <Box
                    sx={{
                        display: { xs: "none", md: "block" },
                        minWidth: 0,
                        minHeight: 0,
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 2,
                        bgcolor: "background.paper",
                        overflowY: "auto",
                        overflowX: "hidden",
                        ...hiddenScrollbar
                    }}
                >
                    {sidebar}
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        minWidth: 0,
                        minHeight: {
                            xs: 500,
                            md: 0
                        },
                        height: {
                            xs: "auto",
                            md: "100%"
                        },
                        border: { xs: 0, md: 1 },
                        borderColor: "divider",
                        borderRadius: { xs: 0, md: 2 },
                        bgcolor: {
                            xs: "transparent",
                            md: "background.paper"
                        },
                        p: { xs: 0, md: 2, lg: 3 },
                        overflow: "hidden"
                    }}
                >
                    <SearchContainer />
                </Box>

                <Box
                    sx={{
                        minWidth: 0,
                        minHeight: {
                            xs: 300,
                            md: 0
                        },
                        height: {
                            xs: "auto",
                            md: "100%"
                        },
                        gridColumn: {
                            xs: "auto",
                            md: "2 / -1",
                            lg: "auto"
                        },
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 2,
                        bgcolor: "background.paper",
                        p: { xs: 2, sm: 3 },
                        overflowY: {
                            xs: "visible",
                            md: "auto"
                        },
                        overflowX: "hidden",
                        ...hiddenScrollbar
                    }}
                >
                    <SelectedPlaylistPanel
                        playlist={selectedPlaylist}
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
                        onPlayTrack={handlePlayTrack}
                    />
                </Box>
            </Box>

            <CreatePlaylistDialog
                open={isCreateDialogOpen}
                isCreating={
                    createPlaylistStatus === RequestStatus.PENDING
                }
                onClose={handleCloseCreateDialog}
                onSubmit={handleCreatePlaylist}
            />
        </Box>
    );
};

export default PlaylistScreen;
