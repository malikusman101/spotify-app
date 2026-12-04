
import { FC, ReactElement, useEffect, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemAvatar,
    ListItemText,
    Typography
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineRounded";

import { Playlist } from "../../types";
import { hiddenScrollbar } from "../../../../theme/theme";

interface PlaylistSidebarProps {
    playlists: Playlist[];
    selectedPlaylistId: string | null;
    onSelectPlaylist: (playlistId: string) => void;
    onCreatePlaylist: () => void;
    onRemovePlaylist: (playlistId: string) => void;
    isLoading: boolean;
    isRemoving: boolean;
    removeError?: string;
    removeSucceeded: boolean;
    error?: string;
}

const PlaylistSidebar: FC<PlaylistSidebarProps> = ({
    playlists,
    selectedPlaylistId,
    onSelectPlaylist,
    onCreatePlaylist,
    onRemovePlaylist,
    isLoading,
    isRemoving,
    removeError,
    removeSucceeded,
    error
}): ReactElement => {
    const [playlistToRemove, setPlaylistToRemove] =
        useState<Playlist | null>(null);

    useEffect(() => {
        if (removeSucceeded) {
            setPlaylistToRemove(null);
        }
    }, [removeSucceeded]);

    const handleOpenRemoveDialog = (playlist: Playlist): void => {
        setPlaylistToRemove(playlist);
    };

    const handleCloseRemoveDialog = (): void => {
        if (!isRemoving) {
            setPlaylistToRemove(null);
        }
    };

    const handleConfirmRemove = (): void => {
        if (!playlistToRemove || isRemoving) {
            return;
        }

        onRemovePlaylist(playlistToRemove.id);
    };

    return (
        <Box
            component="aside"
            aria-labelledby="playlist-sidebar-heading"
            sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflowY: "auto",
                ...hiddenScrollbar
            }}
        >
            <Typography
                id="playlist-sidebar-heading"
                variant="h6"
                component="h2"
                sx={{ px: 2, py: 2 }}
            >
                Your Library
            </Typography>

            <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={onCreatePlaylist}
                fullWidth
                sx={{
                    mx: 2,
                    mb: 2,
                    width: "auto",
                    minHeight: 44
                }}
            >
                Create playlist
            </Button>

            {isLoading && (
                <Box
                    role="status"
                    aria-live="polite"
                    sx={{ display: "flex", justifyContent: "center", p: 3 }}
                >
                    <CircularProgress size={28} aria-label="Loading playlists" />
                </Box>
            )}

            {!isLoading && error && (
                <Alert severity="error" sx={{ mx: 2 }}>
                    {error}
                </Alert>
            )}

            {!isLoading && !error && playlists.length === 0 && (
                <Typography color="text.secondary" sx={{ px: 2, py: 1 }}>
                    You don't have any playlists yet.
                </Typography>
            )}

            {!isLoading && !error && playlists.length > 0 && (
                <List disablePadding aria-label="Your playlists">
                    {playlists.map((playlist) => {
                        const isSelected =
                            selectedPlaylistId === playlist.id;

                        return (
                            <ListItem
                                key={playlist.id}
                                disablePadding
                                secondaryAction={
                                    <IconButton
                                        edge="end"
                                        aria-label={`Remove ${playlist.name}`}
                                        title={`Remove ${playlist.name}`}
                                        onClick={() =>
                                            handleOpenRemoveDialog(playlist)
                                        }
                                        disabled={isRemoving}
                                        sx={{
                                            mr: 1,
                                            color: "error.main",
                                            minWidth: 44,
                                            minHeight: 44,
                                            "&:hover": {
                                                color: "error.dark",
                                                backgroundColor: "action.hover"
                                            }
                                        }}
                                    >
                                        <DeleteOutlineIcon />
                                    </IconButton>
                                }
                            >
                                <ListItemButton
                                    selected={isSelected}
                                    onClick={() =>
                                        onSelectPlaylist(playlist.id)
                                    }
                                    aria-current={
                                        isSelected ? "page" : undefined
                                    }
                                    sx={{
                                        px: 2,
                                        py: 1,
                                        pr: 7,
                                        textAlign: "left",
                                        "&.Mui-selected": {
                                            backgroundColor: "action.selected"
                                        },
                                        "&.Mui-selected:hover": {
                                            backgroundColor: "action.selected"
                                        }
                                    }}
                                >
                                    <ListItemAvatar sx={{ minWidth: 56 }}>
                                        <Avatar
                                            variant="rounded"
                                            src={playlist.imageUrl ?? undefined}
                                            alt=""
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                bgcolor: "action.disabledBackground"
                                            }}
                                        >
                                            ♪
                                        </Avatar>
                                    </ListItemAvatar>

                                    <ListItemText
                                        primary={playlist.name}
                                        secondary={`${playlist.trackCount} tracks`}
                                        slotProps={{
                                            primary: {
                                                noWrap: true,
                                                sx: {
                                                    fontWeight: isSelected ? 600 : 400
                                                }
                                            },
                                            secondary: {
                                                noWrap: true,
                                                sx: {
                                                    color: "text.secondary",
                                                    fontWeight: 500
                                                }
                                            }
                                        }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>
            )}

            <Dialog
                open={Boolean(playlistToRemove)}
                onClose={handleCloseRemoveDialog}
                fullWidth
                maxWidth="xs"
                aria-labelledby="remove-playlist-title"
                aria-describedby="remove-playlist-description"
            >
                <DialogTitle id="remove-playlist-title">
                    Remove playlist?
                </DialogTitle>

                <DialogContent>
                    <DialogContentText id="remove-playlist-description">
                        Are you sure you want to remove{" "}
                        <strong>{playlistToRemove?.name}</strong> from your
                        library? This action cannot be undone from this screen.
                        Your individual songs will not be deleted from Spotify.
                    </DialogContentText>

                    {removeError && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            {removeError}
                        </Alert>
                    )}
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={handleCloseRemoveDialog}
                        disabled={isRemoving}
                        color="inherit"
                        sx={{ minHeight: 44 }}
                    >
                        Cancel
                    </Button>

                    <Button
                        onClick={handleConfirmRemove}
                        color="error"
                        variant="contained"
                        disabled={isRemoving}
                        startIcon={
                            isRemoving ? (
                                <CircularProgress size={16} color="inherit" />
                            ) : (
                                <DeleteOutlineIcon />
                            )
                        }
                        sx={{ minHeight: 44 }}
                    >
                        {isRemoving ? "Removing..." : "Remove playlist"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default PlaylistSidebar;
