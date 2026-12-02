
import { FC, ReactElement } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    List,
    ListItemButton,
    ListItemAvatar,
    ListItemText,
    Typography
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";

import { Playlist } from "../../types";

interface PlaylistSidebarProps {
    playlists: Playlist[];
    selectedPlaylistId: string | null;
    onSelectPlaylist: (playlistId: string) => void;
    isLoading: boolean;
    error?: string;
    onCreatePlaylist: () => void;
}

const PlaylistSidebar: FC<PlaylistSidebarProps> = ({
    playlists,
    selectedPlaylistId,
    onSelectPlaylist,
    onCreatePlaylist,
    isLoading,
    error
}): ReactElement => {
    return (
        <Box
            component="aside"
            aria-labelledby="playlist-sidebar-heading"
            sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflowY: "auto"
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
                        const isSelected = selectedPlaylistId === playlist.id;

                        return (
                            <ListItemButton
                                key={playlist.id}
                                component="button"
                                selected={isSelected}
                                onClick={() => onSelectPlaylist(playlist.id)}
                                aria-current={isSelected ? "page" : undefined}
                                sx={{
                                    px: 2,
                                    py: 1,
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
                                                color: "#B3B3B3",
                                                fontWeight: 500,
                                                opacity: 1
                                            }
                                        }
                                    }}
                                />
                            </ListItemButton>
                        );
                    })}
                </List>
            )}
        </Box>
    );
};

export default PlaylistSidebar;
