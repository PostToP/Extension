import {useState} from "preact/hooks";
import type {CurrentlyPlaying} from "../../common/CurrentlyPlaying";
import {log} from "../log";
import {deleteMusicReview, submitMusicReview} from "../review";

type MusicVerdict = NonNullable<CurrentlyPlaying["isMusic"]>;
type ReviewRequestState = "idle" | "sending" | "submitted" | "deleted" | "failed";

export function MusicReview({watchID, verdict}: {watchID: string; verdict: MusicVerdict}) {
  const [requestState, setRequestState] = useState<ReviewRequestState>("idle");

  async function sendReview(request: () => Promise<void>, doneState: ReviewRequestState) {
    setRequestState("sending");
    try {
      await request();
      setRequestState(doneState);
    } catch (error) {
      log.error("Music review request failed", error);
      setRequestState("failed");
    }
  }

  const reportOppositeVerdict = () => sendReview(() => submitMusicReview(watchID, !verdict.is_music), "submitted");
  const undoReview = () => sendReview(() => deleteMusicReview(watchID, verdict.is_music), "deleted");

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-[14px] bg-black/22 px-3 py-2.5 text-[13px]">
      <span className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={`size-2 rounded-full ${verdict.is_music ? "bg-live" : "border border-text-secondary"}`}
        />
        {verdict.is_music ? "Music, shared" : "Not music, not shared"}
      </span>
      <ReviewAction
        verdict={verdict}
        requestState={requestState}
        onReport={reportOppositeVerdict}
        onUndo={undoReview}
      />
    </div>
  );
}

function ReviewAction({
  verdict,
  requestState,
  onReport,
  onUndo,
}: {
  verdict: MusicVerdict;
  requestState: ReviewRequestState;
  onReport: () => void;
  onUndo: () => void;
}) {
  // user_submission holds the user's own is_music answer, or null when they have not reviewed this video
  const hasUserReview = verdict.user_submission !== null && verdict.user_submission !== undefined;

  if (verdict.reviewed) return <span className="text-text-secondary">Reviewed by an admin</span>;
  if (requestState === "submitted") return <span className="text-text-secondary">Thanks, review sent</span>;
  if (requestState === "deleted") return <span className="text-text-secondary">Review removed</span>;

  if (requestState === "failed") {
    return (
      <span role="alert" className="flex items-center gap-2 text-danger">
        Couldn't send the review
        <button type="button" className="text-button tint-link" onClick={hasUserReview ? onUndo : onReport}>
          Try again
        </button>
      </span>
    );
  }

  const isSending = requestState === "sending";
  if (hasUserReview) {
    return (
      <span className="flex items-center gap-2 text-text-secondary">
        You said {verdict.user_submission ? "music" : "not music"}
        <button type="button" className="text-button tint-link" disabled={isSending} onClick={onUndo}>
          Undo
        </button>
      </span>
    );
  }

  return (
    <button type="button" className="text-button tint-link" disabled={isSending} onClick={onReport}>
      {verdict.is_music ? "Not music?" : "It's music"}
    </button>
  );
}
