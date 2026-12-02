
export interface SpotifySearchResponse {
    tracks: {
        items: SpotifySearchTrack[];
        total: number;
        limit: number;
        offset: number;
        next: string | null;
        previous: string | null;
    };
}

export interface SpotifySearchTrack {
    id: string;
    uri: string;
    name: string;
    duration_ms: number;
    artists: {
        id: string;
        name: string;
    }[];
    album: {
        name: string;
        images: {
            url: string;
            height: number | null;
            width: number | null;
        }[];
    };
}

