// YouTube keeps extra players (Shorts, hover previews) in the DOM and can swap the main player's <video>
export const MAIN_VIDEO_SELECTOR = "#movie_player video.video-stream";

export function isMainVideo(target: EventTarget | null): target is HTMLVideoElement {
  return target instanceof HTMLVideoElement && target.matches(MAIN_VIDEO_SELECTOR);
}

export class MusicService {
  public static async pullData(): Promise<any> {
    throw new Error("Method not implemented.");
  }

  public static currentTime(): number {
    return document.querySelector<HTMLVideoElement>(MAIN_VIDEO_SELECTOR)?.currentTime ?? 0;
  }

  protected static getWatchIDURL() {
    const {href} = document.location;
    const watchID = href.match(/v=([^&#]{5,})/)?.[1];
    return watchID;
  }
}
