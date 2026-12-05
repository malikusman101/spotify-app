
import { FC, ReactElement } from "react";

import {
    IconButton,
    InputAdornment,
    TextField
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
}

const SearchBar: FC<SearchBarProps> = ({
    value,
    onChange
}): ReactElement => {
    return (
        <TextField
            fullWidth
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Search for songs, artists, or albums"
            aria-label="Search Spotify tracks"
            size="medium"
            sx={(theme) => {
                const isDark = theme.palette.mode === "dark";

                return {
                    "& .MuiOutlinedInput-root": {
                        color: theme.palette.text.primary,
                        borderRadius: 999,
                        minHeight: 48,
                        paddingInline: 0.5,
                        backgroundColor: isDark ? "#242424" : "#EFF1F4",
                        transition:
                            "background-color 160ms ease, box-shadow 160ms ease",
                        "& fieldset": {
                            borderColor: "transparent"
                        },
                        "&:hover": {
                            backgroundColor: isDark ? "#2A2A2A" : "#E7EAEE"
                        },
                        "&:hover fieldset": {
                            borderColor: "transparent"
                        },
                        "&.Mui-focused": {
                            backgroundColor: isDark ? "#2A2A2A" : "#FFFFFF",
                            boxShadow: `0 0 0 2px ${theme.palette.primary.main}`
                        },
                        "&.Mui-focused fieldset": {
                            borderColor: "transparent"
                        }
                    },
                    "& .MuiInputBase-input": {
                        paddingBlock: 1.25
                    },
                    "& .MuiInputBase-input::placeholder": {
                        color: theme.palette.text.secondary,
                        opacity: 1
                    },
                    "& .MuiInputAdornment-root": {
                        color: theme.palette.text.secondary
                    }
                };
            }}
            slotProps={{
                input: {
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    ),
                    endAdornment: value ? (
                        <InputAdornment position="end">
                            <IconButton
                                aria-label="Clear search"
                                onClick={() => onChange("")}
                                edge="end"
                                size="small"
                                sx={{
                                    color: "text.secondary",
                                    "&:hover": {
                                        color: "text.primary",
                                        bgcolor: "action.hover"
                                    }
                                }}
                            >
                                <ClearIcon />
                            </IconButton>
                        </InputAdornment>
                    ) : undefined
                }
            }}
        />
    );
};

export default SearchBar;
