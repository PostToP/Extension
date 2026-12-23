import {log} from "./log";

window.dispatchEvent(
  new CustomEvent("POSTTOP_INSTALLED", {
    detail: {version: "1.0"},
  }),
);

// @ts-expect-error
if (!window.__postToPInjected) {
  // @ts-expect-error
  window.__postToPInjected = true;
} else {
  // a restarted background worker re-injects and has lost its tab state; ask the live instance to resend
  window.dispatchEvent(new CustomEvent("POSTTOP_RESYNC"));
  throw Error("Already injected");
}
log.info(`content_script.ts called`);
