import { useCallback, useSyncExternalStore } from "react";

/**
 * 미디어 쿼리가 지금 맞는지 (화면 크기가 바뀌면 다시 그림)
 * 서버에서는 화면을 모르므로 false
 */
function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mediaQueryList = window.matchMedia(query);
      mediaQueryList.addEventListener("change", onChange);
      return () => mediaQueryList.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export default useMediaQuery;
