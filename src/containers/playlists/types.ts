
export interface Playlist {
    id: string;
    name: string;
    description: string;
    imageUrl: string | null;
    trackCount: number;
  }
  
  export interface Track {
    id: string;
    name: string;
    artists: string[];
    albumName: string;
    imageUrl: string | null;
    durationMs: number;
    uri: string;
  }  