import { createContext } from "react";

export interface ToastType {
  id: string;
  message: string;
  /** 표시 시간(ms). 기본 3000, action이 있으면 5000 */
  duration?: number;
  /** 메시지 옆 버튼 (예: 되돌리기). 누르면 실행하고 토스트를 닫음 */
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  addToast: (toastType: Omit<ToastType, "id">) => void;
  deleteToast: (id: string) => void;
  /**
   * 토스트를 이 요소 바로 위에 띄우도록 등록 (useToastAnchor가 사용)
   * null이면 화면 맨 아래에 띄움 (useToastAtScreenBottom이 사용)
   * 반환한 함수를 부르면 등록 해제
   */
  registerAnchor: (element: HTMLElement | null) => () => void;
}

const ToastContext = createContext<ToastContextType>({
  addToast: () => {},
  deleteToast: () => {},
  registerAnchor: () => () => {},
});

export default ToastContext;
