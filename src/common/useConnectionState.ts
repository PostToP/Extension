import {useEffect, useState} from "preact/hooks";
import type {GetChromeMessage, IChromeResponse} from "./Chrome";

export type ConnectionState = "connecting" | "connected" | "disconnected";

const POLL_INTERVAL_MS = 2000;

function convertReadyStateToConnectionState(readyState: number | undefined): ConnectionState {
  if (readyState === WebSocket.OPEN) return "connected";
  if (readyState === WebSocket.CONNECTING) return "connecting";
  return "disconnected";
}

export function useConnectionState(chromeSendMessage: (op: GetChromeMessage) => Promise<IChromeResponse>) {
  const [connectionState, setConnectionState] = useState<ConnectionState>("connecting");

  useEffect(() => {
    async function fetchConnectionState() {
      try {
        const response = await chromeSendMessage("GET_WEBSOCKET_STATUS");
        setConnectionState(convertReadyStateToConnectionState(response?.value));
      } catch (error) {
        console.error("Failed to get websocket status", error);
        setConnectionState("disconnected");
      }
    }

    fetchConnectionState();
    // Poll, because the background sends no message when the socket opens or closes
    const interval = setInterval(fetchConnectionState, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [chromeSendMessage]);

  return connectionState;
}
