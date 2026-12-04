
import { createTheme, PaletteMode } from "@mui/material";

import { getPalette } from "./palette";
import { typography } from "./typography";

export const hiddenScrollbar = {
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    "&::-webkit-scrollbar": {
        width: 0,
        height: 0,
        display: "none"
    }
} as const;

export const createAppTheme = (mode: PaletteMode) => {
    return createTheme({
        palette: getPalette(mode),
        typography,
        shape: {
            borderRadius: 10
        },
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    html: {
                        colorScheme: mode
                    },
                    body: {
                        margin: 0,
                        minWidth: 320,
                        colorScheme: mode,
                        backgroundColor: getPalette(mode).background.default
                    },
                    "*": {
                        boxSizing: "border-box"
                    },
                    "*:focus-visible": {
                        outline: "2px solid #1DB954",
                        outlineOffset: "3px"
                    },
                    "::selection": {
                        backgroundColor: "rgba(29,185,84,0.35)"
                    },
                    "@media (prefers-reduced-motion: reduce)": {
                        "*, *::before, *::after": {
                            scrollBehavior: "auto !important",
                            animationDuration: "0.01ms !important",
                            animationIterationCount: "1 !important",
                            transitionDuration: "0.01ms !important"
                        }
                    }
                }
            },
            MuiButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 8,
                        minHeight: 44,
                        paddingInline: 16
                    }
                }
            },
            MuiIconButton: {
                styleOverrides: {
                    root: {
                        minWidth: 44,
                        minHeight: 44
                    }
                }
            },
            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundImage: "none"
                    }
                }
            }
        }
    });
};
