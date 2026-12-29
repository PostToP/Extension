import "../style/globals.css";
import {render} from "preact";
import {AdvancedSettings} from "./components/AdvancedSettings";
import {ConnectionStatus} from "./components/ConnectionStatus";
import {LoginForm} from "./components/LoginForm";
import {SettingsForm} from "./components/SettingsForm";

function App() {
  return (
    <main className="mx-auto flex max-w-[560px] flex-col gap-10 px-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-3">
          <img src="icons/icon48.png" alt="" className="size-[26px]" />
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">PostToP settings</h1>
        </div>
        <ConnectionStatus />
      </header>

      <section aria-labelledby="account-heading" className="flex flex-col gap-3">
        <h2 id="account-heading" className="text-[15px] font-semibold">
          Account
        </h2>
        <LoginForm />
      </section>

      <section aria-labelledby="tracking-heading" className="flex flex-col gap-3">
        <h2 id="tracking-heading" className="text-[15px] font-semibold">
          Share playback from
        </h2>
        <SettingsForm />
      </section>

      <details className="flex flex-col gap-3">
        <summary className="disclosure-summary text-[15px] font-semibold">Advanced</summary>
        <div className="mt-3">
          <AdvancedSettings />
        </div>
      </details>
    </main>
  );
}

render(<App />, document.getElementById("root") || document.body);
