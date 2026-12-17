import { useContext, useEffect } from "react";

import ToastContext from "@/shared/lib/context/toast";

/**
 * enabled인 동안 토스트를 화면 맨 아래에 띄움
 * 화면 버튼 위에 띄우도록 등록된 곳이 있어도 이쪽이 나중이면 이쪽을 따름
 * (예: 가운데 모달이 열려 뒤 화면의 버튼이 가려졌을 때)
 */
function useToastAtScreenBottom(enabled: boolean) {
  const { registerAnchor } = useContext(ToastContext);

  useEffect(() => {
    if (!enabled) return;
    return registerAnchor(null);
  }, [enabled, registerAnchor]);
}

export default useToastAtScreenBottom;
