
import { FC, ReactElement, ReactNode } from "react";
import PlayerContainer from "./containers/player/PlayerContainer";
import {
    Box,
    Container,
    IconButton,
    Tooltip,
    Typography,
    PaletteMode,
    alpha
} from "@mui/material";

import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";

interface AppLayoutProps {
    children: ReactNode;
    mode: PaletteMode;
    onThemeChange: () => void;
}

const AppLayout: FC<AppLayoutProps> = ({
    children,
    mode,
    onThemeChange
}): ReactElement => {
    const isDarkMode = mode === "dark";

    return (
        <Box
            sx={{
                minHeight: "100dvh",
                display: "flex",
                flexDirection: "column",
                bgcolor: "transparent",
                color: "text.primary"
            }}
        >
            <Box
                component="header"
                sx={(theme) => ({
                    position: "sticky",
                    top: 0,
                    zIndex: 11,
                    minHeight: 64,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    px: { xs: 2, md: 4 },
                    pt: "env(safe-area-inset-top)",
                    borderBottom: 1,
                    borderColor: "divider",
                    bgcolor: "background.paper",
                    "@supports (backdrop-filter: blur(12px))": {
                        bgcolor: alpha(theme.palette.background.paper, 0.72),
                        backdropFilter: "saturate(180%) blur(14px)"
                    }
                })}
            >
                <Typography
                    component="span"
                    sx={{
                        fontSize: "1.125rem",
                        fontWeight: 800,
                        letterSpacing: "-0.04em"
                    }}
                >
                    Soundspace
                </Typography>

                <Tooltip
                    title={
                        isDarkMode
                            ? "Switch to light mode"
                            : "Switch to dark mode"
                    }
                >
                    <IconButton
                        onClick={onThemeChange}
                        aria-label={
                            isDarkMode
                                ? "Switch to light mode"
                                : "Switch to dark mode"
                        }
                        sx={{
                            color: "text.primary",
                            border: 1,
                            borderColor: "divider"
                        }}
                    >
                        {isDarkMode ? (
                            <LightModeIcon />
                        ) : (
                            <DarkModeIcon />
                        )}
                    </IconButton>
                </Tooltip>
            </Box>

            <Container
                component="main"
                maxWidth={false}
                disableGutters
                sx={{
                    flex: 1,
                    width: "100%",
                    maxWidth: "1800px",
                    mx: "auto"
                }}
            >
                {children}
            </Container>

            <Box
                component="footer"
                aria-label="Music player"
                sx={(theme) => ({
                    position: "sticky",
                    bottom: 0,
                    zIndex: 10,
                    borderTop: 1,
                    borderColor: "divider",
                    bgcolor: "background.paper",
                    pb: "env(safe-area-inset-bottom)",
                    "@supports (backdrop-filter: blur(12px))": {
                        bgcolor: alpha(theme.palette.background.paper, 0.86),
                        backdropFilter: "saturate(180%) blur(12px)"
                    }
                })}
            >
                <PlayerContainer />
            </Box>
        </Box>
    );
};

export default AppLayout;
