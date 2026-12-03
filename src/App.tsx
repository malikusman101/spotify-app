
import "./App.css";

import { FC, ReactElement, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    CssBaseline,
    PaletteMode,
    ThemeProvider
} from "@mui/material";

import { AppDispatch } from "./store/store";

import { selectUser } from "./containers/auth/selectors";
import { fetchPlaylists } from "./containers/playlists/slice";

import PlaylistScreen from "./containers/playlists/PlaylistScreen";

import AppLayout from "./AppLayout";
import { createAppTheme } from "./theme/theme";

const getInitialThemeMode = (): PaletteMode => {
    const savedMode = localStorage.getItem("soundspace-theme");

    if (savedMode === "light" || savedMode === "dark") {
        return savedMode;
    }

    return "dark";
};

const App: FC = (): ReactElement => {
    const dispatch = useDispatch<AppDispatch>();
    const user = useSelector(selectUser);

    const [mode, setMode] = useState<PaletteMode>(getInitialThemeMode);

    const theme = useMemo(
        () => createAppTheme(mode),
        [mode]
    );

    useEffect(() => {
        localStorage.setItem("soundspace-theme", mode);
    }, [mode]);

    useEffect(() => {
        if (user) {
            dispatch(fetchPlaylists());
        }
    }, [user, dispatch]);

    const handleThemeChange = (): void => {
        setMode((currentMode) =>
            currentMode === "dark" ? "light" : "dark"
        );
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />

            <AppLayout
                mode={mode}
                onThemeChange={handleThemeChange}
            >
                <PlaylistScreen />
            </AppLayout>
        </ThemeProvider>
    );
};

export default App;
