import {useContext} from "preact/hooks";
import {useConnectionState} from "../common/useConnectionState";
import {chromeSendMessage} from "./Chrome";
import {CurrentlyPlayingData} from "./components/CurrentlyPlaying";
import {MusicReview} from "./components/MusicReview";
import {IdlePopup, TrackPopup} from "./components/PopupLayout";
import {TrackDetails} from "./components/TrackDetails";
import {CurrentlyPlayingContext} from "./context/CurrentlyPlayingContext";
import {useCoverHue} from "./useCoverHue";

export default function Popup() {
  const currentlyPlaying = useContext(CurrentlyPlayingContext);
  const connectionState = useConnectionState(chromeSendMessage);
  const watchID = currentlyPlaying?.watchID;

  if (connectionState === "disconnected") {
    return (
      <IdlePopup title="Can't reach PostToP" description="Retrying every second.">
        <span className="flex items-center gap-2 text-[13px] text-text-secondary">
          <span aria-hidden="true" className="size-2 rounded-full bg-danger" />
          Offline
        </span>
      </IdlePopup>
    );
  }

  if (!currentlyPlaying || !watchID) {
    return (
      <IdlePopup
        title="Nothing playing"
        description="Play a song on YouTube or YouTube Music and it shows up here, and on your profile once it counts as music."
      />
    );
  }

  return (
    <PlayingPopup watchID={watchID}>
      <CurrentlyPlayingData />
      {currentlyPlaying.isMusic && <MusicReview key={watchID} watchID={watchID} verdict={currentlyPlaying.isMusic} />}
      <TrackDetails currentlyPlaying={currentlyPlaying} />
    </PlayingPopup>
  );
}

function PlayingPopup({watchID, children}: {watchID: string; children: preact.ComponentChildren}) {
  const hue = useCoverHue(watchID);
  return (
    <TrackPopup watchID={watchID} hue={hue}>
      {children}
    </TrackPopup>
  );
}
