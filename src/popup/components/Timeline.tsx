import {useEffect, useState} from "preact/hooks";
import {VideoStatus} from "../../common/CurrentlyPlaying";

export default function Timeline({
  currentTime,
  duration,
  playbackStatus,
}: {
  currentTime: number;
  duration: number;
  playbackStatus: VideoStatus;
}) {
  const [currentTimeState, setCurrentTimeState] = useState(currentTime);

  useEffect(() => {
    setCurrentTimeState(currentTime);
  }, [currentTime]);

  const isRunning =
    duration !== 0 && (playbackStatus === VideoStatus.PLAYING || playbackStatus === VideoStatus.STARTED);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setCurrentTimeState(t => t + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  const progress = duration > 0 ? Math.min((currentTimeState / duration) * 100, 100) : 0;

  return (
    <div className="mt-[18px] flex flex-col gap-1.5">
      <div
        role="progressbar"
        aria-label="Playback position"
        aria-valuemin={0}
        aria-valuemax={Math.floor(duration)}
        aria-valuenow={Math.floor(currentTimeState)}
        className="h-[5px] w-full overflow-hidden rounded-full bg-white/18">
        <div
          className={`h-full rounded-full ${isRunning ? "tint-progress" : "bg-white/40"}`}
          style={{width: `${progress}%`}}
        />
      </div>
      <div className="flex justify-between text-xs text-text-secondary tabular-nums">
        <span>{formatTime(currentTimeState)}</span>
        {playbackStatus === VideoStatus.PAUSED && <span>Paused</span>}
        {playbackStatus === VideoStatus.ENDED && <span>Ended</span>}
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) {
    return "0:00";
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}
