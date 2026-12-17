"use client";
import { useEffect } from "react";

import { dimStatusBar } from "./theme";

/** active인 동안 상단바(PWA 상태 표시줄)를 화면을 덮는 배경(--color-backdrop)과 같은 만큼 어둡게 함 */
function useDimStatusBar(active: boolean) {
  useEffect(() => {
    if (!active) return;
    return dimStatusBar();
  }, [active]);
}

export default useDimStatusBar;
