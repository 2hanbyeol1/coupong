import { useCallback, useContext } from "react";

import ToastContext from "@/shared/lib/context/toast";

/**
 * 토스트가 이 요소를 가리지 않고 바로 위에 뜨도록 하는 ref
 * 화면 아래쪽 버튼 영역에 붙임. 여러 개가 화면에 있으면 가장 나중에 나타난 것을 따름
 * (예: 화면 버튼 위에 있다가, 바텀시트가 열리면 시트 버튼 위로)
 */
function useToastAnchor<T extends HTMLElement>() {
  const { registerAnchor } = useContext(ToastContext);

  // 렌더할 때마다 다시 등록되지 않도록 고정
  return useCallback(
    (element: T | null) => {
      if (!element) return;
      return registerAnchor(element);
    },
    [registerAnchor],
  );
}

export default useToastAnchor;
