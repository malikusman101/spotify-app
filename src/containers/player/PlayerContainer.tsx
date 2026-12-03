
import { FC, ReactElement } from "react";
import { useDispatch, useSelector } from "react-redux";

import { AppDispatch } from "../../store/store";
import { RequestStatus } from "../../types/requests";

import {
    selectCurrentTrack,
    selectIsPlaying,
    selectPositionMs,
    selectDurationMs,
    selectVolume,
    selectPlayerDeviceId,
    selectPlayerStatus,
    selectPlayerError
} from "./selectors";

import {
    pausePlayback,
    resumePlayback,
    playNextTrack,
    playPreviousTrack,
    seekToPosition,
    changeVolume
} from "./slice";

import PlayerBar from "./component/Playbar/PlayerBar";

const PlayerContainer: FC = (): ReactElement => {
    const dispatch = useDispatch<AppDispatch>();

    const currentTrack = useSelector(selectCurrentTrack);
    const isPlaying = useSelector(selectIsPlaying);
    const positionMs = useSelector(selectPositionMs);
    const durationMs = useSelector(selectDurationMs);
    const volume = useSelector(selectVolume);
    const deviceId = useSelector(selectPlayerDeviceId);
    const status = useSelector(selectPlayerStatus);
    const error = useSelector(selectPlayerError);

    const isReady =
        status === RequestStatus.SUCCESS &&
        Boolean(deviceId);

    const handlePlayPause = (): void => {
        dispatch(isPlaying ? pausePlayback() : resumePlayback());
    };

    return (
        <PlayerBar
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            positionMs={positionMs}
            durationMs={durationMs}
            volume={volume}
            isReady={isReady}
            error={error}
            onPlayPause={handlePlayPause}
            onNext={() => dispatch(playNextTrack())}
            onPrevious={() => dispatch(playPreviousTrack())}
            onSeek={(position) => dispatch(seekToPosition(position))}
            onVolumeChange={(nextVolume) =>
                dispatch(changeVolume(nextVolume))
            }
        />
    );
};

export default PlayerContainer;
