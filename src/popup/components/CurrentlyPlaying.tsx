import {useContext} from "preact/hooks";
import type {CurrentlyPlaying} from "../../common/CurrentlyPlaying";
import {CurrentlyPlayingContext} from "../context/CurrentlyPlayingContext";
import LoadingIco from "./LoadingIco";
import formatNER from "./NER";
import Timeline from "./Timeline";

export function CurrentlyPlayingData() {
  const currentlyPlaying = useContext(CurrentlyPlayingContext);
  if (!currentlyPlaying?.watchID) return null;

  const {title, subtitle} = formatNER(
    currentlyPlaying.NER ?? null,
    currentlyPlaying.trackName || "Unknown title",
    currentlyPlaying.artistName || "Unknown artist",
  );
  const pendingStepLabel = describePendingServerStep(currentlyPlaying);

  return (
    <section aria-label="Now playing" className="flex flex-col">
      <div className="flex flex-col gap-1">
        <h1 className="line-clamp-3 text-[30px] leading-none font-bold tracking-[-0.045em]" title={title}>
          {title}
        </h1>
        <p className="truncate text-[15px] leading-tight text-white/72" title={subtitle}>
          {subtitle}
        </p>
      </div>
      <Timeline
        currentTime={currentlyPlaying.time || 0}
        duration={currentlyPlaying.length || 0}
        playbackStatus={currentlyPlaying.status || 1}
      />
      {pendingStepLabel && (
        <p className="mt-4 flex items-center gap-2 text-xs text-text-secondary">
          <LoadingIco />
          {pendingStepLabel}
        </p>
      )}
    </section>
  );
}

// The server answers in stages: metadata, then the is-music verdict, then named entities for music only
function describePendingServerStep(currentlyPlaying: CurrentlyPlaying) {
  if (currentlyPlaying.isMusic === undefined) return "Checking whether it's music…";
  if (currentlyPlaying.isMusic.is_music && currentlyPlaying.NER === undefined) return "Recognizing title and artist…";
  return null;
}
