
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

export const appBackground = (mode: PaletteMode) => {
    const isDark = mode === "dark";

    return {
        backgroundColor: isDark ? "#0B0B0C" : "#F4F6F8",
        backgroundImage: isDark
            ? [
                "radial-gradient(1100px 560px at 50% -12%, rgba(29,185,84,0.10), transparent 62%)",
                "linear-gradient(180deg, #0B0B0C 0%, #131315 42%, #1A1B1E 100%)"
            ].join(", ")
            : [
                "radial-gradient(1100px 560px at 50% -12%, rgba(29,185,84,0.08), transparent 62%)",
                "linear-gradient(180deg, #FCFDFD 0%, #F3F5F7 55%, #EBEEF1 100%)"
            ].join(", "),
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed"
    } as const;
};

export const surfaceShadow = (mode: PaletteMode) =>
    mode === "dark"
        ? "0 1px 2px rgba(0,0,0,0.40), 0 12px 32px rgba(0,0,0,0.34)"
        : "0 1px 2px rgba(16,24,40,0.04), 0 12px 32px rgba(16,24,40,0.07)";

export const createAppTheme = (mode: PaletteMode) => {
    const isDark = mode === "dark";

    return createTheme({
        palette: getPalette(mode),
        typography,
        shape: {
            borderRadius: 12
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
                        minHeight: "100dvh",
                        colorScheme: mode,
                        ...appBackground(mode),
                        WebkitFontSmoothing: "antialiased",
                        MozOsxFontSmoothing: "grayscale",
                        textRendering: "optimizeLegibility",
                        WebkitTapHighlightColor: "transparent"
                    },
                    "*": {
                        boxSizing: "border-box"
                    },
                    "*:focus-visible": {
                        outline: "2px solid #1DB954",
                        outlineOffset: "2px",
                        borderRadius: "6px"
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
                defaultProps: {
                    disableElevation: true
                },
                styleOverrides: {
                    root: {
                        borderRadius: 10,
                        minHeight: 44,
                        paddingInline: 18,
                        transition:
                            "background-color 160ms ease, border-color 160ms ease, color 160ms ease"
                    }
                }
            },
            MuiIconButton: {
                styleOverrides: {
                    root: {
                        minWidth: 44,
                        minHeight: 44,
                        borderRadius: 10,
                        transition:
                            "background-color 160ms ease, color 160ms ease"
                    }
                }
            },
            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundImage: "none"
                    },
                    outlined: {
                        borderColor: getPalette(mode).divider
                    }
                }
            },
            MuiOutlinedInput: {
                styleOverrides: {
                    root: {
                        borderRadius: 10,
                        transition: "border-color 160ms ease",
                        "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: getPalette(mode).divider
                        },
                        "&:hover:not(.Mui-focused) .MuiOutlinedInput-notchedOutline": {
                            borderColor: isDark ? "#3D3D3D" : "#CBD1D8"
                        }
                    }
                }
            },
            MuiMenu: {
                styleOverrides: {
                    paper: {
                        borderRadius: 12,
                        border: `1px solid ${getPalette(mode).divider}`,
                        boxShadow: isDark
                            ? "0 10px 30px rgba(0,0,0,0.55)"
                            : "0 10px 30px rgba(16,24,40,0.10)"
                    }
                }
            },
            MuiMenuItem: {
                styleOverrides: {
                    root: {
                        borderRadius: 8,
                        marginInline: 6,
                        minHeight: 40
                    }
                }
            },
            MuiTooltip: {
                defaultProps: {
                    arrow: true,
                    enterDelay: 400
                },
                styleOverrides: {
                    tooltip: {
                        borderRadius: 8,
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        paddingInline: 10,
                        paddingBlock: 6,
                        backgroundColor: isDark ? "#2E2E2E" : "#23262A"
                    },
                    arrow: {
                        color: isDark ? "#2E2E2E" : "#23262A"
                    }
                }
            },
            MuiAlert: {
                styleOverrides: {
                    root: {
                        borderRadius: 12
                    }
                }
            },
            MuiDrawer: {
                styleOverrides: {
                    paper: {
                        backgroundImage: "none"
                    }
                }
            },
            MuiSlider: {
                styleOverrides: {
                    thumb: {
                        width: 12,
                        height: 12,
                        transition: "box-shadow 160ms ease, width 160ms ease, height 160ms ease",
                        "&:hover, &.Mui-focusVisible": {
                            width: 14,
                            height: 14
                        }
                    },
                    rail: {
                        opacity: isDark ? 0.28 : 0.22
                    }
                }
            },
            MuiLinearProgress: {
                styleOverrides: {
                    root: {
                        borderRadius: 999
                    }
                }
            }
        }
    });
};
