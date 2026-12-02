
import { FC, FormEvent, ReactElement, useEffect, useState } from "react";

import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField
} from "@mui/material";

interface CreatePlaylistDialogProps {
    open: boolean;
    isCreating: boolean;
    error?: string;
    onClose: () => void;
    onSubmit: (data: {
        name: string;
        description: string;
    }) => void;
}

const CreatePlaylistDialog: FC<CreatePlaylistDialogProps> = ({
    open,
    isCreating,
    error,
    onClose,
    onSubmit
}): ReactElement => {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    useEffect(() => {
        if (open) {
            setName("");
            setDescription("");
        }
    }, [open]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        debugger
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName || isCreating) {
            return;
        }

        onSubmit({
            name: trimmedName,
            description: description.trim()
        });
    };

    const handleClose = (): void => {
        if (!isCreating) {
            onClose();
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="sm"
            aria-labelledby="create-playlist-title"
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle id="create-playlist-title">
                    Create a playlist
                </DialogTitle>

                <DialogContent>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <TextField
                        autoFocus
                        required
                        fullWidth
                        margin="normal"
                        label="Playlist name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        slotProps={{
                            htmlInput: {
                                maxLength: 100
                            }
                        }}
                        helperText={`${name.length}/100 characters`}
                        disabled={isCreating}
                    />

                    <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        margin="normal"
                        label="Description (optional)"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        slotProps={{
                            htmlInput: {
                                maxLength: 300
                            }
                        }}
                        helperText={`${description.length}/300 characters`}
                        disabled={isCreating}
                    />
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={handleClose}
                        disabled={isCreating}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={!name.trim() || isCreating}
                    >
                        {isCreating ? "Creating..." : "Create"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default CreatePlaylistDialog;
