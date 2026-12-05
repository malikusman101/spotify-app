import { FC, ReactElement, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    Box,
    Button,
    Drawer,
    alpha
} from "@mui/material";

import LibraryMusicIcon from "@mui/icons-material/LibraryMusic";

import { AppDispatch } from "../../store/store";
import { RequestStatus } from "../../types/requests";
import { hiddenScrollbar, surfaceShadow } from "../../theme/theme";

import SearchContainer from "../search/SearchContainer";

import PlaylistSidebar from "./components/PlaylistSidebar";
import SelectedPlaylistPanel from "./components/SelectedPlaylistPanel/SelectedPlaylistPanel";

import { pausePlayback, playTrackFromQueue, resumePlayback } from "../player/slice";

import {
    selectPlaylists,
    selectPlaylistsStatus,
    selectPlaylistsError,
    selectSelectedPlaylistId,
    selectSelectedPlaylist,
    selectSortedPlaylistTracks,
    selectTrackSort,
    selectPlaylistTracksStatus,
    selectPlaylistTracksError,
    selectRemoveTrackStatus,
    selectRemoveTrackError,
    selectCreatePlaylistStatus,
    selectRemovePlaylistStatus,
    selectRemovePlaylistError,
    selectUpdatePlaylistStatus,
    selectUpdatePlaylistError,
} from "./selectors";

import {
    removeTrack,
    selectPlaylist,
    createPlaylist,
    removePlaylist,
    updatePlaylist,
    setTrackSort
} from "./slice";

import {
    selectCurrentTrack,
    selectIsPlaying
} from "../player/selectors";

import { Track, TrackSort } from "./types";
import PlaylistDetailsDialog from "./components/CreatePlaylistDialog/PlaylistDetailsDialog";

type DialogMode = "create" | "edit" | null;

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
    const tracks = useSelector(selectSortedPlaylistTracks);
    const trackSort = useSelector(selectTrackSort);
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

    // Update playlist state
    const updatePlaylistStatus = useSelector(selectUpdatePlaylistStatus);
    const rawUpdatePlaylistError = useSelector(selectUpdatePlaylistError);

    const currentlyPlayingTrack = useSelector(selectCurrentTrack);
const isPlaying = useSelector(selectIsPlaying);

const currentlyPlayingUri = currentlyPlayingTrack?.uri ?? null;

    const updatePlaylistError =
        typeof rawUpdatePlaylistError === "string"
            ? rawUpdatePlaylistError
            : undefined;

    const removeTrackNotice =
        removeTrackStatus === RequestStatus.SUCCESS
            ? {
                severity: "success" as const,
                message: "Track removed from the playlist."
            }
            : removeTrackStatus === RequestStatus.ERROR
                ? {
                    severity: "error" as const,
                    message: removeTrackError ?? "Could not remove the track."
                }
                : undefined;

    const [dialogMode, setDialogMode] = useState<DialogMode>(null);
    const [isLibraryDrawerOpen, setIsLibraryDrawerOpen] = useState(false);

    const isCreating =
        createPlaylistStatus === RequestStatus.PENDING;

    const isUpdating =
        updatePlaylistStatus === RequestStatus.PENDING;

    const isSubmitting = dialogMode === "edit" ? isUpdating : isCreating;

    const dialogError =
        dialogMode === "edit" &&
            updatePlaylistStatus === RequestStatus.ERROR
            ? updatePlaylistError
            : undefined;

    // Close the dialog after a successful create or update
    useEffect(() => {
        if (
            createPlaylistStatus === RequestStatus.SUCCESS ||
            updatePlaylistStatus === RequestStatus.SUCCESS
        ) {
            setDialogMode(null);
        }
    }, [createPlaylistStatus, updatePlaylistStatus]);

    // Playlist handlers
    const handleSelectPlaylist = (playlistId: string): void => {
        dispatch(selectPlaylist(playlistId));
        setIsLibraryDrawerOpen(false);
    };

    const handleRemoveTrack = (trackUri: string): void => {
        dispatch(removeTrack(trackUri));
    };

    const handleRemovePlaylist = (playlistId: string): void => {
        dispatch(removePlaylist(playlistId));
    };

    const handleSubmitPlaylistDetails = (data: {
        name: string;
        description: string;
    }): void => {
        if (dialogMode === "create") {
            dispatch(createPlaylist(data));
            return;
        }

        if (dialogMode === "edit" && selectedPlaylist) {
            dispatch(
                updatePlaylist({
                    playlistId: selectedPlaylist.id,
                    ...data
                })
            );
        }
    };

    // Dialog handler
    const handleOpenCreateDialog = (): void => {
        setDialogMode("create");
    };

    const handleOpenEditDialog = (): void => {
        if (selectedPlaylist) {
            setDialogMode("edit");
        }
    };

    const handleCloseDialog = (): void => {
        if (!isCreating && !isUpdating) {
            setDialogMode(null);
        }
    };

    const handleOpenLibraryDrawer = (): void => {
        setIsLibraryDrawerOpen(true);
    };

    const handleCloseLibraryDrawer = (): void => {
        setIsLibraryDrawerOpen(false);
    };
    const handlePlayTrack = (track: Track, index: number): void => {
        if (currentlyPlayingUri === track.uri) {
            if (isPlaying) {
                dispatch(pausePlayback());
            } else {
                dispatch(resumePlayback());
            }
    
            return;
        }
    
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
                    lg: "calc(100dvh - 64px - var(--player-height, 96px))"
                },
                minHeight: {
                    xs: "auto",
                    lg: 0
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
                        lg: "100%"
                    },
                    minHeight: 0
                }}
            >
                <Box
                    sx={(theme) => ({
                        display: { xs: "none", md: "block" },
                        alignSelf: { md: "start", lg: "stretch" },
                        maxHeight: { md: "70dvh", lg: "none" },
                        minWidth: 0,
                        minHeight: 0,
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 3,
                        bgcolor: alpha(theme.palette.background.paper, 0.74),
                        boxShadow: surfaceShadow(theme.palette.mode),
                        overflowY: "auto",
                        overflowX: "hidden",
                        ...hiddenScrollbar
                    })}
                >
                    {sidebar}
                </Box>

                <Box
                    sx={(theme) => ({
                        display: "flex",
                        flexDirection: "column",
                        minWidth: 0,
                        minHeight: 0,
                        height: {
                            xs: "auto",
                            lg: "100%"
                        },
                        border: { xs: 0, md: 1 },
                        borderColor: "divider",
                        borderRadius: { xs: 0, md: 3 },
                        bgcolor: {
                            xs: "transparent",
                            md: alpha(theme.palette.background.paper, 0.74)
                        },
                        boxShadow: {
                            xs: "none",
                            md: surfaceShadow(theme.palette.mode)
                        },
                        p: { xs: 0, md: 2, lg: 3 },
                        overflow: { xs: "visible", lg: "hidden" }
                    })}
                >
                    <SearchContainer />
                </Box>

                <Box
                    sx={(theme) => ({
                        minWidth: 0,
                        minHeight: 0,
                        height: {
                            xs: "auto",
                            lg: "100%"
                        },
                        gridColumn: {
                            xs: "auto",
                            md: "1 / -1",
                            lg: "auto"
                        },
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 3,
                        bgcolor: alpha(theme.palette.background.paper, 0.74),
                        boxShadow: surfaceShadow(theme.palette.mode),
                        p: { xs: 2, sm: 3 },
                        overflowY: {
                            xs: "visible",
                            lg: "auto"
                        },
                        overflowX: "hidden",
                        ...hiddenScrollbar
                    })}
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
                                : undefined
                        }
                        notice={removeTrackNotice}
                        isRemoving={
                            removeTrackStatus === RequestStatus.PENDING
                        }
                        sort={trackSort}
                        onSortChange={(sort: TrackSort) =>
                            dispatch(setTrackSort(sort))
                        }
                        onRemoveTrack={handleRemoveTrack}
                        onPlayTrack={handlePlayTrack}
                        onEditPlaylist={handleOpenEditDialog}
                        currentlyPlayingUri={currentlyPlayingUri}
                        isPlaying={isPlaying}

                    />
                </Box>
            </Box>

            <PlaylistDetailsDialog
                open={dialogMode !== null}
                mode={dialogMode ?? "create"}
                playlist={
                    dialogMode === "edit" && selectedPlaylist
                        ? {
                            id: selectedPlaylist.id,
                            name: selectedPlaylist.name,
                            description: selectedPlaylist.description ?? ""
                        }
                        : undefined
                }
                isSubmitting={isSubmitting}
                error={dialogError}
                onClose={handleCloseDialog}
                onSubmit={handleSubmitPlaylistDetails}
            />
        </Box>
    );
};

export default PlaylistScreen;