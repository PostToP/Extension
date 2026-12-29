import {useEffect, useState} from "preact/compat";
import {SettingsRepository} from "../../common/repository/SettingsRepository";
import {Switch} from "./Switch";

export function SettingsForm() {
  const [ytEnabled, setYtEnabled] = useState(false);
  const [ytMusicEnabled, setYtMusicEnabled] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    SettingsRepository.getSettings().then(settings => {
      setYtEnabled(settings.yt);
      setYtMusicEnabled(settings.ytmusic);
    });
  }, []);

  async function saveSiteSetting(key: "yt" | "ytmusic", isEnabled: boolean, setEnabled: (isEnabled: boolean) => void) {
    setEnabled(isEnabled);
    setErrorMessage(null);
    try {
      await SettingsRepository.setSetting(key, isEnabled);
    } catch (error) {
      console.error("Failed to save setting", error);
      setEnabled(!isEnabled);
      setErrorMessage("Couldn't save the setting. Try again.");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="divide-y divide-border rounded-[22px] bg-surface px-[22px] py-1">
        <Switch
          label="YouTube"
          description="www.youtube.com"
          isChecked={ytEnabled}
          onChange={isEnabled => saveSiteSetting("yt", isEnabled, setYtEnabled)}
        />
        <Switch
          label="YouTube Music"
          description="music.youtube.com"
          isChecked={ytMusicEnabled}
          onChange={isEnabled => saveSiteSetting("ytmusic", isEnabled, setYtMusicEnabled)}
        />
      </div>
      {errorMessage && (
        <p role="alert" className="text-danger">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
