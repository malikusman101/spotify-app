
import { Track } from "../playlists/types";

const SPOTIFY_SDK_URL = "https://sdk.scdn.co/spotify-player.js";

interface SpotifyArtist {
    name: string;
}

interface SpotifyAlbum {
    name: string;
    images?: Array<{
        url: string;
    }>;
}

interface SpotifySDKTrack {
    id: string;
    uri: string;
    name: string;
    duration_ms: number;
    artists: SpotifyArtist[];
    album: SpotifyAlbum;
}

interface SpotifySDKPlayerState {
    paused: boolean;
    position: number;
    duration: number;
    track_window: {
        current_track: SpotifySDKTrack | null;
    };
}

interface SpotifySDKPlayerError {
    message: string;
}

interface SpotifySDKPlayer {
    connect(): Promise<boolean>;
    disconnect(): void;
    pause(): Promise<void>;
    resume(): Promise<void>;
    addListener(
        event: string,
        callback: (data: any) => void
    ): boolean;
    removeListener(event: string): boolean;
}

interface SpotifySDKPlayerConstructor {
    new(options: {
        name: string;
        getOAuthToken: (callback: (token: string) => void) => void;
        volume?: number;
    }): SpotifySDKPlayer;
}

interface SpotifySDK {
    Player: SpotifySDKPlayerConstructor;
}

declare global {
    interface Window {
        Spotify?: SpotifySDK;
        onSpotifyWebPlaybackSDKReady?: () => void;
    }
}

export interface PlayerServiceCallbacks {
    onReady: (deviceId: string) => void;
    onNotReady: (deviceId: string) => void;
    onStateChanged: (state: {
        currentTrack: Track | null;
        isPlaying: boolean;
        positionMs: number;
        durationMs: number;
    }) => void;
    onError: (message: string) => void;
}

let sdkPromise: Promise<void> | null = null;

let player: SpotifySDKPlayer | null = null;

const loadSpotifySDK = (): Promise<void> => {
    if (window.Spotify) {
        return Promise.resolve();
    }

    if (sdkPromise) {
        return sdkPromise;
    }

    sdkPromise = new Promise<void>((resolve, reject) => {
        const existingScript = document.querySelector<HTMLScriptElement>(
            `script[src="${SPOTIFY_SDK_URL}"]`
        );

        window.onSpotifyWebPlaybackSDKReady = () => resolve();

        if (existingScript) {
            existingScript.addEventListener("error", () => {
                sdkPromise = null;
                reject(new Error("Unable to load the Spotify SDK."));
            });
            return;
        }

        const script = document.createElement("script");

        script.src = SPOTIFY_SDK_URL;
        script.async = true;

        script.onerror = () => {
            sdkPromise = null;
            reject(new Error("Unable to load the Spotify SDK."));
        };

        document.body.appendChild(script);
    });

    return sdkPromise;
};


const mapSpotifyTrack = (
    spotifyTrack: SpotifySDKTrack | null
): Track | null => {
    if (!spotifyTrack) {
        return null;
    }

    return {
        id: spotifyTrack.id,
        uri: spotifyTrack.uri,
        name: spotifyTrack.name,
        artists: spotifyTrack.artists.map((artist) => artist.name),
        albumName: spotifyTrack.album.name,
        durationMs: spotifyTrack.duration_ms,
        imageUrl: spotifyTrack.album.images?.[0]?.url ?? null
    };
};


export const initializeSpotifyPlayer = async (
    getAccessToken: () => string | undefined,
    callbacks: PlayerServiceCallbacks
): Promise<void> => {
    await loadSpotifySDK();

    if (!window.Spotify) {
        throw new Error("Spotify SDK was loaded, but is unavailable.");
    }

    if (player) {
        player.disconnect();
        player = null;
    }

    const spotifyPlayer = new window.Spotify.Player({
        name: "Soundspace Web Player",

        getOAuthToken: (callback) => {
            const accessToken = getAccessToken();

            if (accessToken) {
                callback(accessToken);
            } else {
                callbacks.onError("No Spotify access token is available.");
            }
        },

        volume: 0.5
    });

    player = spotifyPlayer;

    spotifyPlayer.addListener("ready", ({ device_id }: { device_id: string }) => {
        callbacks.onReady(device_id);
    });

    spotifyPlayer.addListener(
        "not_ready",
        ({ device_id }: { device_id: string }) => {
            callbacks.onNotReady(device_id);
        }
    );

    spotifyPlayer.addListener(
        "player_state_changed",
        (state: SpotifySDKPlayerState | null) => {
            if (!state) {
                return;
            }

            callbacks.onStateChanged({
                currentTrack: mapSpotifyTrack(
                    state.track_window.current_track
                ),
                isPlaying: !state.paused,
                positionMs: state.position,
                durationMs: state.duration
            });
        }
    );

    spotifyPlayer.addListener(
        "initialization_error",
        (error: SpotifySDKPlayerError) => {
            callbacks.onError(error.message);
        }
    );

    spotifyPlayer.addListener(
        "authentication_error",
        (error: SpotifySDKPlayerError) => {
            callbacks.onError(error.message);
        }
    );

    spotifyPlayer.addListener(
        "account_error",
        (error: SpotifySDKPlayerError) => {
            callbacks.onError(error.message);
        }
    );

    spotifyPlayer.addListener(
        "playback_error",
        (error: SpotifySDKPlayerError) => {
            callbacks.onError(error.message);
        }
    );

    const connected = await spotifyPlayer.connect();

    if (!connected) {
        throw new Error("Spotify player could not connect.");
    }
};

export const disconnectSpotifyPlayer = (): void => {
    if (!player) {
        return;
    }

    player.disconnect();
    player = null;
};

export const pauseSpotifyPlayer = async (): Promise<void> => {
    if (!player) {
        throw new Error("The Spotify player is not initialized.");
    }

    await player.pause();
};

export const resumeSpotifyPlayer = async (): Promise<void> => {
    if (!player) {
        throw new Error("The Spotify player is not initialized.");
    }

    await player.resume();
};
