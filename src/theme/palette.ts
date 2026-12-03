
import { PaletteMode } from "@mui/material";

export const getPalette = (mode: PaletteMode) => {
    const isDark = mode === "dark";

    return {
        mode,
        primary: {
            main: "#1DB954",
            light: "#4ADE80",
            dark: "#15803D",
            contrastText: "#07150B"
        },
        secondary: {
            main: isDark ? "#B3B3B3" : "#5F6368"
        },
        background: {
            default: isDark ? "#101010" : "#F6F7F8",
            paper: isDark ? "#191919" : "#FFFFFF"
        },
        text: {
            primary: isDark ? "#F5F5F5" : "#171717",
            secondary: isDark ? "#B3B3B3" : "#62666A"
        },
        divider: isDark ? "#303030" : "#E5E7EB",
        error: {
            main: isDark ? "#F87171" : "#D32F2F"
        },
        success: {
            main: isDark ? "#4ADE80" : "#16803D"
        },
        action: {
            hover: isDark
                ? "rgba(255,255,255,0.06)"
                : "rgba(0,0,0,0.04)",
            selected: isDark
                ? "rgba(29,185,84,0.16)"
                : "rgba(29,185,84,0.10)",
            disabledBackground: isDark ? "#292929" : "#E5E7EB"
        }
    };
};
