import {Fragment} from "preact";
import {type CurrentlyPlaying, VideoStatus} from "../../common/CurrentlyPlaying";

type NamedEntities = NonNullable<CurrentlyPlaying["NER"]>;

const NAMED_ENTITY_LABELS: [keyof NamedEntities, string][] = [
  ["TITLE", "Title"],
  ["ALT_TITLE", "Alternative title"],
  ["ORIGINAL_AUTHOR", "Original author"],
  ["FEATURING", "Featuring"],
  ["VOCALIST", "Vocalist"],
  ["VOCALOID", "Vocaloid"],
  ["MODIFIER", "Modifier"],
  ["ALBUM", "Album"],
  ["MISC_PERSON", "Other person"],
];

const STATUS_LABELS: Record<VideoStatus, string> = {
  [VideoStatus.STARTED]: "Started",
  [VideoStatus.PLAYING]: "Playing",
  [VideoStatus.PAUSED]: "Paused",
  [VideoStatus.ENDED]: "Ended",
};

export function TrackDetails({currentlyPlaying}: {currentlyPlaying: CurrentlyPlaying}) {
  const verdict = currentlyPlaying.isMusic;
  const trackEntries: [string, string][] = [
    ["Watch ID", currentlyPlaying.watchID ?? "-"],
    ["Title", currentlyPlaying.trackName ?? "-"],
    ["Artist", currentlyPlaying.artistName ?? "-"],
    ["Status", currentlyPlaying.status === undefined ? "-" : STATUS_LABELS[currentlyPlaying.status]],
    ["Is music", formatYesNo(verdict?.is_music)],
    ["Reviewed", formatYesNo(verdict?.reviewed)],
    ["Your review", formatUserReview(verdict?.user_submission)],
    ["Genres", currentlyPlaying.genres?.genres.join(", ") ?? "-"],
    ["Length", formatSeconds(currentlyPlaying.length)],
    ["Current time", formatSeconds(currentlyPlaying.currentTime)],
    ["Updated", formatTimestamp(currentlyPlaying.updatedAt)],
  ];

  return (
    <details className="mt-3 text-xs">
      <summary className="disclosure-summary">Details</summary>
      <DetailList entries={trackEntries} />
      {currentlyPlaying.NER && (
        <>
          <h3 className="mt-4 font-medium text-text-secondary">Recognized entities</h3>
          <DetailList entries={listNamedEntityEntries(currentlyPlaying.NER)} />
        </>
      )}
    </details>
  );
}

function DetailList({entries}: {entries: [string, string][]}) {
  return (
    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 tabular-nums">
      {entries.map(([label, value]) => (
        <Fragment key={label}>
          <dt className="text-text-secondary">{label}</dt>
          <dd className="break-words">{value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

function listNamedEntityEntries(namedEntities: NamedEntities): [string, string][] {
  const entries: [string, string][] = [];
  for (const [key, label] of NAMED_ENTITY_LABELS) {
    const values = namedEntities[key] ?? [];
    if (values.length > 0) entries.push([label, values.join(", ")]);
  }
  return entries;
}

function formatYesNo(value?: boolean) {
  if (value === undefined) return "-";
  return value ? "Yes" : "No";
}

function formatUserReview(userSubmission?: boolean | null) {
  if (userSubmission === undefined || userSubmission === null) return "-";
  return userSubmission ? "Music" : "Not music";
}

function formatSeconds(value?: number) {
  if (value === undefined || value === null) return "-";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function formatTimestamp(value?: number) {
  if (!value) return "-";
  return new Date(value).toLocaleString();
}
