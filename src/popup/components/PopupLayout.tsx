import type {ComponentChildren} from "preact";
import {browser} from "../../common/browser";
import {log} from "../log";

export function openSettingsPage() {
  browser.runtime.openOptionsPage().catch(error => log.error("Failed to open the settings page", error));
}

function PopupHeader() {
  return (
    <header className="absolute inset-x-4 top-4 z-10 flex items-center justify-between">
      <span className="flex items-center gap-2.5 text-[15px] font-semibold">
        <img src="icons/icon32.png" alt="" className="size-[22px]" />
        PostToP
      </span>
      <button
        type="button"
        aria-label="Settings"
        title="Settings"
        onClick={openSettingsPage}
        className="-mr-2.5 flex size-11 cursor-pointer items-center justify-center rounded-xl text-white/80 hover:bg-white/10 hover:text-text">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          className="size-5"
          aria-hidden="true">
          <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="10" cy="17" r="2" />
        </svg>
      </button>
    </header>
  );
}

export function IdlePopup({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ComponentChildren;
}) {
  return (
    <div className="popup-idle relative flex min-h-60 w-[340px] flex-col gap-4 px-[18px] pt-16 pb-[18px]">
      <PopupHeader />
      <div className="flex flex-col gap-0.5">
        <h1 className="text-xl leading-tight font-semibold tracking-[-0.02em]">{title}</h1>
        <p className="text-sm leading-[1.45] text-text-secondary">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function TrackPopup({watchID, hue, children}: {watchID: string; hue: number; children: ComponentChildren}) {
  const coverUrl = `https://i.ytimg.com/vi/${watchID}/mqdefault.jpg`;

  return (
    <div className="popup-track relative isolate w-[340px] overflow-hidden" style={{"--np-h": hue}}>
      <div
        key={`art-${watchID}`}
        aria-hidden="true"
        className="popup-art-enter absolute -inset-20 -z-10 bg-cover bg-center opacity-55 blur-[40px] saturate-[1.6]"
        style={{backgroundImage: `url(${coverUrl})`}}
      />
      <div key={`cover-${watchID}`} aria-hidden="true" className="popup-art-enter popup-art-mask relative h-[210px]">
        <img src={coverUrl} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="popup-art-shade absolute inset-0" />
      </div>
      <PopupHeader />
      <div className="relative -mt-[58px] px-[18px] pb-4">{children}</div>
    </div>
  );
}
