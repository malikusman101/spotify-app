
import { Track } from "../playlists/types";
import { RequestStatus } from "../../types/requests";

export interface PlayerState {
    currentTrack: Track | null;

    isPlaying: boolean;

    positionMs: number;
    durationMs: number;

    queue: Track[];
    currentIndex: number;

    volume: number;

    deviceId: string | null;

    status: RequestStatus;
    error?: string;
}
