import {useEffect, useState} from "preact/compat";
import {SettingsRepository} from "../../common/repository/SettingsRepository";

export function AdvancedSettings() {
  const [serverAddress, setServerAddress] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    SettingsRepository.getSettings().then(settings => {
      setServerAddress(settings.serverAddress);
    });
  }, []);

  async function handleSave(event: Event) {
    event.preventDefault();
    try {
      await SettingsRepository.setSetting("serverAddress", serverAddress.trim());
      setSaveMessage("Saved.");
    } catch (error) {
      console.error("Failed to save server address", error);
      setSaveMessage("Couldn't save the server address. Try again.");
    }
  }

  function handleAddressInput(event: Event) {
    setServerAddress((event.currentTarget as HTMLInputElement).value);
    setSaveMessage("");
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-2">
      <label htmlFor="server-address" className="field-label">
        Server address
      </label>
      <div className="flex gap-2">
        <input
          id="server-address"
          className="field-input"
          type="text"
          value={serverAddress}
          onInput={handleAddressInput}
          placeholder="192.168.1.5:8001"
          spellcheck={false}
          required
        />
        <button type="submit" className="button-secondary">
          Save
        </button>
      </div>
      <p role="status" className="text-[13px] text-text-secondary">
        {saveMessage}
      </p>
    </form>
  );
}
