import "./SingleMount";
import {CurrentlyPlaying, VideoStatus} from "../common/CurrentlyPlaying";
import {chromeSendMessage} from "./Chrome";
import {handleAbort, handleEnded, handleLoadedMetadata, handlePause, handleResume, handleSeek} from "./Handlers";
import {log} from "./log";
import {isMainVideo, MAIN_VIDEO_SELECTOR, type MusicService} from "./service/MusicService";
import Youtube from "./service/Youtube";
import YoutubeMusic from "./service/YoutubeMusic";

function mount() {
  const {hostname} = document.location;
  let strategy: typeof MusicService;
  if (hostname === "music.youtube.com") strategy = YoutubeMusic;
  else if (hostname === "www.youtube.com") strategy = Youtube;
  else {
    log.warn(`Not a supported website: ${hostname}`);
    return;
  }

  const currentlyPlaying = new CurrentlyPlaying();
  listenToMainVideo("play", () => handleResume(currentlyPlaying));
  listenToMainVideo("pause", () => handlePause(currentlyPlaying));
  listenToMainVideo("seeked", () => handleSeek(currentlyPlaying));

  listenToMainVideo("loadedmetadata", () => handleLoadedMetadata(strategy, currentlyPlaying));

  const mainVideo = document.querySelector<HTMLVideoElement>(MAIN_VIDEO_SELECTOR);
  if (mainVideo && mainVideo.readyState >= 1) handleLoadedMetadata(strategy, currentlyPlaying);

  listenToMainVideo("ended", () => handleEnded(currentlyPlaying));
  listenToMainVideo("abort", () => handleAbort(currentlyPlaying));
  listenToMainVideo("emptied", () => handleAbort(currentlyPlaying));

  window.addEventListener("beforeunload", () => {
    currentlyPlaying.clear();
    chromeSendMessage("VIDEO_UPDATE", currentlyPlaying.safe());
  });

  window.addEventListener("POSTTOP_RESYNC", () => {
    if (!currentlyPlaying.watchID || currentlyPlaying.status === VideoStatus.ENDED) return;
    chromeSendMessage("VIDEO_UPDATE", currentlyPlaying.safe());
  });

  log.info("Succesfully mounted to video player");

  let debounceTimeout: ReturnType<typeof setTimeout> | null = null;
  currentlyPlaying.onUpdate(currentlyPlaying => {
    if (currentlyPlaying.status === VideoStatus.ENDED) {
      if (debounceTimeout) clearTimeout(debounceTimeout);
      chromeSendMessage("VIDEO_UPDATE", currentlyPlaying.safe());
      return;
    }

    if (debounceTimeout) clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
      chromeSendMessage("VIDEO_UPDATE", currentlyPlaying.safe());
    }, 100);
  });
}

// media events do not bubble, so a capturing document listener follows whichever <video> the player currently holds
function listenToMainVideo(type: string, handler: () => void) {
  document.addEventListener(
    type,
    event => {
      if (isMainVideo(event.target)) handler();
    },
    true,
  );
}

mount();
