
import {
    FC,
    FormEvent,
    ReactElement,
    useEffect,
    useId,
    useState
} from "react";

import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Typography,
    useMediaQuery,
    useTheme
} from "@mui/material";

interface PlaylistDetailsDialogProps {
    open: boolean;
    mode: "create" | "edit";
    playlist?: {
        id: string;
        name: string;
        description: string;
    };
    isSubmitting: boolean;
    error?: string;
    onClose: () => void;
    onSubmit: (data: {
        name: string;
        description: string;
    }) => void;
}

const MAX_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 300;

const PlaylistDetailsDialog: FC<PlaylistDetailsDialogProps> = ({
    open,
    mode,
    playlist,
    isSubmitting,
    error,
    onClose,
    onSubmit
}): ReactElement => {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    const id = useId();
    const nameHelperId = `${id}-name-helper`;
    const descriptionHelperId = `${id}-description-helper`;

    const isEditMode = mode === "edit";
    const isValidName = Boolean(name.trim());
    const hasChanges =
        name.trim() !== playlist?.name ||
        description.trim() !== (playlist?.description ?? "");

    useEffect(() => {
        if (open) {
            setName(isEditMode ? playlist?.name ?? "" : "");
            setDescription(
                isEditMode ? playlist?.description ?? "" : ""
            );
        }
    }, [
        open,
        isEditMode,
        playlist?.id,
        playlist?.name,
        playlist?.description
    ]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName || isSubmitting) {
            return;
        }

        if (isEditMode && (!playlist || !hasChanges)) {
            return;
        }

        onSubmit({
            name: trimmedName,
            description: description.trim()
        });
    };

    const handleClose = (): void => {
        if (!isSubmitting) {
            onClose();
        }
    };

    const title = isEditMode
        ? "Edit playlist"
        : "Create a playlist";

    const submitLabel = isEditMode
        ? "Save changes"
        : "Create playlist";

    const loadingLabel = isEditMode
        ? "Saving..."
        : "Creating...";

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="sm"
            fullScreen={isMobile}
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-description`}
        >
            <Box component="form" onSubmit={handleSubmit}>
                <DialogTitle
                    id={`${id}-title`}
                    sx={{ pt: 3, px: 3, pb: 1 }}
                >
                    <Typography
                        variant="h5"
                        component="span"
                        sx={{ fontWeight: 700 }}
                    >
                        {title}
                    </Typography>
                </DialogTitle>

                <DialogContent sx={{ px: 3, pt: 1 }}>
                    <Typography
                        id={`${id}-description`}
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 3 }}
                    >
                        {isEditMode
                            ? "Update your playlist name and description."
                            : "Give your playlist a name and, if you like, add a description. You can change these details later."}
                    </Typography>

                    {error && (
                        <Alert
                            severity="error"
                            role="alert"
                            sx={{ mb: 2 }}
                        >
                            {error}
                        </Alert>
                    )}

                    <TextField
                        autoFocus={!isMobile}
                        required
                        fullWidth
                        label="Playlist name"
                        placeholder="My favorite songs"
                        value={name}
                        onChange={(event) =>
                            setName(event.target.value)
                        }
                        disabled={isSubmitting}
                        slotProps={{
                            htmlInput: {
                                maxLength: MAX_NAME_LENGTH,
                                "aria-describedby": nameHelperId
                            },
                            formHelperText: {
                                id: nameHelperId
                            }
                        }}
                        helperText={`${name.length}/${MAX_NAME_LENGTH} characters`}
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        label="Description"
                        placeholder="What's this playlist about?"
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                        disabled={isSubmitting}
                        slotProps={{
                            htmlInput: {
                                maxLength: MAX_DESCRIPTION_LENGTH,
                                "aria-describedby": descriptionHelperId
                            },
                            formHelperText: {
                                id: descriptionHelperId
                            }
                        }}
                        helperText={`${description.length}/${MAX_DESCRIPTION_LENGTH} characters`}
                    />
                </DialogContent>

                <DialogActions
                    sx={{
                        px: 3,
                        py: 2.5,
                        gap: 1
                    }}
                >
                    <Button
                        onClick={handleClose}
                        disabled={isSubmitting}
                        color="inherit"
                        sx={{ minHeight: 44 }}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={
                            !isValidName ||
                            isSubmitting ||
                            (isEditMode && (!playlist || !hasChanges))
                        }
                        startIcon={
                            isSubmitting ? (
                                <CircularProgress
                                    size={16}
                                    color="inherit"
                                />
                            ) : undefined
                        }
                        sx={{
                            minHeight: 44,
                            minWidth: 120
                        }}
                    >
                        {isSubmitting
                            ? loadingLabel
                            : submitLabel}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
};

export default PlaylistDetailsDialog;
