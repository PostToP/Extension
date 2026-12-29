import {AuthRepository} from "../common/repository/AuthRepository";
import {SettingsRepository} from "../common/repository/SettingsRepository";
import {serverFetch} from "../common/serverUrl";

async function sendMusicReviewRequest(method: "POST" | "DELETE", watchID: string, isMusic: boolean) {
  const token = await AuthRepository.getAuthToken();
  const address = await SettingsRepository.getSetting("serverAddress");

  const response = await serverFetch(address, "/review/music", {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${token}`,
    },
    body: JSON.stringify({watchID, is_music: isMusic}),
  });
  if (!response.ok) throw new Error(`Review request failed with HTTP ${response.status}`);
}

export function submitMusicReview(watchID: string, isMusic: boolean) {
  return sendMusicReviewRequest("POST", watchID, isMusic);
}

// The server validates DELETE bodies with the POST schema, so is_music is required although it is not used
export function deleteMusicReview(watchID: string, isMusic: boolean) {
  return sendMusicReviewRequest("DELETE", watchID, isMusic);
}
