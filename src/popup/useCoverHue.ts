import {useEffect, useState} from "preact/hooks";
import {findNearestEquivalentHue, measureCoverHue, VIOLET_HUE} from "./coverHue";
import {log} from "./log";

export function useCoverHue(watchID: string) {
  const [hue, setHue] = useState(VIOLET_HUE);

  useEffect(() => {
    let isCurrent = true;
    measureCoverHue(watchID)
      .then(measuredHue => {
        if (isCurrent) setHue(shownHue => findNearestEquivalentHue(shownHue, measuredHue ?? VIOLET_HUE));
      })
      .catch(error => log.error("Failed to measure the cover hue", error));
    return () => {
      isCurrent = false;
    };
  }, [watchID]);

  return hue;
}
