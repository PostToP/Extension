import {useEffect, useState} from "preact/compat";
import {AuthRepository} from "../../common/repository/AuthRepository";
import {SettingsRepository} from "../../common/repository/SettingsRepository";
import {serverFetch} from "../../common/serverUrl";
import {chromeSendMessage} from "../Chrome";

const SERVER_ERROR_STATUS = 500;

async function sendLoginRequest(username: string, password: string) {
  const address = await SettingsRepository.getSetting("serverAddress");
  const body = JSON.stringify({
    username: username,
    password: password,
  });

  const res = await serverFetch(address, "/auth", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: body,
  });
  if (!res.ok) {
    throw new Error(await readLoginErrorMessage(res));
  }
  const data = await res.json();
  await AuthRepository.saveAuthToken(data.token);
}

async function readLoginErrorMessage(response: Response) {
  if (response.status >= SERVER_ERROR_STATUS) return `The server failed to log you in (HTTP ${response.status}).`;

  // Client errors carry {message}; a proxy in front of the server can answer with HTML instead
  const body: {message?: string} = await response.json().catch(() => ({}));
  return body.message ?? `Login failed (HTTP ${response.status}).`;
}

function describeLoginError(error: unknown) {
  if (error instanceof TypeError) return "Couldn't reach the server. Check the server address under Advanced.";
  if (error instanceof Error) return error.message;
  return "Login failed.";
}

function restartWebsocket() {
  chromeSendMessage("RESTART_WEBSOCKET").catch(error => console.error("Failed to restart websocket", error));
}

export function LoginForm() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    AuthRepository.getAuthToken().then(token => setIsLoggedIn(token !== null));
  }, []);

  async function logOut() {
    await AuthRepository.removeAuthToken();
    setIsLoggedIn(false);
    restartWebsocket();
  }

  async function handleLoginSubmit(event: Event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget as HTMLFormElement);
    setIsPending(true);
    setErrorMessage(null);

    try {
      await sendLoginRequest(String(formData.get("username")), String(formData.get("password")));
      setIsLoggedIn(true);
      restartWebsocket();
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage(describeLoginError(error));
    } finally {
      setIsPending(false);
    }
  }

  if (isLoggedIn === null) return null;

  if (isLoggedIn) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-[22px] bg-surface px-[22px] py-4">
        <p>You're logged in.</p>
        <button type="button" className="button-secondary" onClick={logOut}>
          Log out
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleLoginSubmit} className="flex flex-col gap-5 rounded-[22px] bg-surface px-[22px] py-5">
      <label className="field-label flex flex-col gap-1.5">
        Username
        <input className="field-input font-normal" type="text" name="username" autoComplete="username" required />
      </label>

      <label className="field-label flex flex-col gap-1.5">
        Password
        <input
          className="field-input font-normal"
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>

      {errorMessage && (
        <p role="alert" className="text-danger">
          {errorMessage}
        </p>
      )}

      <button type="submit" className="button-primary w-full" disabled={isPending}>
        {isPending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
