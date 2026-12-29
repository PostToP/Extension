import {type ConnectionState, useConnectionState} from "../../common/useConnectionState";
import {chromeSendMessage} from "../Chrome";

const CONNECTION_LABELS: Record<ConnectionState, string> = {
  connecting: "Connecting…",
  connected: "Connected",
  disconnected: "Disconnected",
};

const CONNECTION_DOT_CLASSES: Record<ConnectionState, string> = {
  connecting: "bg-connecting",
  connected: "bg-live",
  disconnected: "bg-danger",
};

export function ConnectionStatus() {
  const connectionState = useConnectionState(chromeSendMessage);

  return (
    <p role="status" className="flex items-center gap-2 whitespace-nowrap text-text-secondary">
      <span aria-hidden="true" className={`size-2 rounded-full ${CONNECTION_DOT_CLASSES[connectionState]}`} />
      {CONNECTION_LABELS[connectionState]}
    </p>
  );
}
