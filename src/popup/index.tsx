import "../style/globals.css";
import {render} from "preact";
import {useEffect, useState} from "preact/hooks";
import {AuthRepository} from "../common/repository/AuthRepository";
import {IdlePopup, openSettingsPage} from "./components/PopupLayout";
import CurrentlyPlayingProvider from "./context/CurrentlyPlayingContext";
import {log} from "./log";
import Popup from "./popup";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    AuthRepository.getAuthToken()
      .then(token => setIsLoggedIn(token !== null))
      .catch(error => log.error("Failed to read the auth token", error));
  }, []);

  if (isLoggedIn === null) return null;

  if (!isLoggedIn) {
    return (
      <IdlePopup title="Log in to start" description="Your plays are tracked once you log in.">
        <button type="button" className="button-primary w-full" onClick={openSettingsPage}>
          Open settings
        </button>
      </IdlePopup>
    );
  }

  return (
    <CurrentlyPlayingProvider>
      <Popup />
    </CurrentlyPlayingProvider>
  );
}

render(<App />, document.getElementById("root") || document.body);
