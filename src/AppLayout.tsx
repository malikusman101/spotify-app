
import { FC, ReactElement, ReactNode } from "react";
import PlayerContainer from "./containers/player/PlayerContainer";
import {
    Box,
    Container,
    IconButton,
    Tooltip,
    Typography,
    PaletteMode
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
                bgcolor: "background.default",
                color: "text.primary"
            }}
        >
            <Box
                component="header"
                sx={{
                    minHeight: 64,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    px: { xs: 2, md: 4 },
                    borderBottom: 1,
                    borderColor: "divider",
                    bgcolor: "background.paper"
                }}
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
                sx={{
                    position: "sticky",
                    bottom: 0,
                    zIndex: 10,
                    borderTop: 1,
                    borderColor: "divider",
                    bgcolor: "background.paper"
                }}
            >
                <PlayerContainer />
            </Box>
        </Box>
    );
};

export default AppLayout;
