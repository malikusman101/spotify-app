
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
            sx={{
                "& .MuiOutlinedInput-root": {
                    color: "#FFFFFF",
                    "& fieldset": {
                        borderColor: "#535353"
                    },
                    "&:hover fieldset": {
                        borderColor: "#B3B3B3"
                    },
                    "&.Mui-focused fieldset": {
                        borderColor: "#1DB954"
                    }
                },
                "& .MuiInputBase-input::placeholder": {
                    color: "#B3B3B3",
                    opacity: 1
                },
                "& .MuiInputAdornment-root": {
                    color: "#B3B3B3"
                }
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
                                sx={{ color: "#B3B3B3" }}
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
