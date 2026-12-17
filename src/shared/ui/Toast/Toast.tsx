"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

import ToastContext, { ToastType } from "@/shared/lib/context/toast";
import useToast from "@/shared/lib/hook/useToast";
import useToastAnchor from "@/shared/lib/hook/useToastAnchor";
import { cn } from "@/shared/lib/util/cn";

/** 등록된 요소(하단 버튼 등)와 토스트 사이 간격(px) */
const ANCHOR_GAP = 12;
/** 키보드가 올라왔을 때 키보드와 토스트 사이 간격(px) */
const KEYBOARD_GAP = 16;

interface ToastProps {
  toast: ToastType;
}

function Toast({
  toast: { id, message, duration = 3000, action },
}: ToastProps) {
  const { deleteToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      deleteToast(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, deleteToast]);

  return (
    <motion.div
      layout
      // 아래에서 들어오고 아래로 나감
      initial={{ y: 16, opacity: 0, scale: 0.96 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 8, opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="pointer-events-auto w-full overflow-hidden rounded-xl border border-white/10 bg-black/80 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.35)] backdrop-blur-lg sm:min-w-[320px] dark:border-white/15 dark:bg-[#2a2a2a]/95"
      role="status"
    >
      <div className="flex items-center justify-center gap-3 py-3 pr-3 pl-5">
        <span className="flex-1 text-base leading-relaxed break-keep whitespace-pre-wrap text-slate-50">
          {message}
        </span>
        {action && (
          <button
            type="button"
            onClick={() => {
              action.onClick();
              deleteToast(id);
            }}
            className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-sm font-semibold text-emerald-300 transition hover:bg-white/10"
          >
            {action.label}
          </button>
        )}
        <button
          type="button"
          onClick={() => deleteToast(id)}
          aria-label="닫기"
          className="cursor-pointer rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}

const isShown = (element: HTMLElement) =>
  element.isConnected && element.getClientRects().length > 0;

/**
 * 토스트 목록의 아래 끝이 올 위치 (화면 위에서부터 px)
 * - 등록된 요소가 있으면 가장 나중 것의 바로 위, 없으면 화면 아래쪽
 * - 키보드가 올라와 그 자리가 가려지면 키보드 바로 위
 */
function getToastBottom(anchors: HTMLElement[], fallback: HTMLElement | null) {
  const anchor = anchors.findLast(isShown);
  const base = anchor
    ? anchor.getBoundingClientRect().top - ANCHOR_GAP
    : (fallback?.getBoundingClientRect().top ?? window.innerHeight);

  // 키보드가 올라오면 보이는 영역(visual viewport)만 줄어들고 fixed 요소는 그 뒤에 가려짐
  const viewport = window.visualViewport;
  if (!viewport) return Math.round(base);
  const visibleBottom = viewport.offsetTop + viewport.height - KEYBOARD_GAP;
  return Math.round(Math.min(base, visibleBottom));
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastType[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const anchorsRef = useRef<HTMLElement[]>([]);
  const hasToasts = toasts.length > 0;

  const addToast = useCallback((toast: Omit<ToastType, "id">) => {
    setToasts((prev) => [...prev, { ...toast, id: uuidv4() }]);
  }, []);

  const deleteToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const registerAnchor = useCallback((element: HTMLElement) => {
    anchorsRef.current = [...anchorsRef.current, element];
    return () => {
      anchorsRef.current = anchorsRef.current.filter((el) => el !== element);
    };
  }, []);

  // 토스트가 떠 있는 동안 매 프레임 자리를 맞춤
  // (시트가 올라오거나 키보드가 열리는 등 기준 요소가 움직여도 따라가도록)
  // 그리기 전에 첫 자리를 잡아야 엉뚱한 곳에서 나타나지 않음
  useLayoutEffect(() => {
    if (!hasToasts) return;

    let frame = 0;
    let lastBottom: number | null = null;
    const place = () => {
      const container = containerRef.current;
      if (container) {
        const bottom = getToastBottom(anchorsRef.current, fallbackRef.current);
        if (bottom !== lastBottom) {
          container.style.transform = `translateY(calc(${bottom}px - 100%))`;
          lastBottom = bottom;
        }
      }
      frame = requestAnimationFrame(place);
    };
    place();

    return () => cancelAnimationFrame(frame);
  }, [hasToasts]);

  return (
    <ToastContext.Provider value={{ addToast, deleteToast, registerAnchor }}>
      {children}
      {/* 기준 요소가 없을 때 토스트 아래 끝이 오는 자리 */}
      <div
        ref={fallbackRef}
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] h-0"
      />
      {/* 바텀시트·모달 위에도 보이도록 그보다 위에 그림 */}
      <div
        ref={containerRef}
        className="pointer-events-none fixed inset-x-4 top-0 z-[70] mx-auto flex max-w-md flex-col gap-2"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <Toast key={toast.id} toast={toast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

/**
 * 토스트가 이 자리 바로 위에 뜨도록 표시하는 빈 요소
 * 기준으로 삼을 요소에 ref를 붙이기 어려울 때 사용 (붙일 수 있으면 useToastAnchor)
 */
export function ToastAnchor({ className }: { className?: string }) {
  const ref = useToastAnchor<HTMLDivElement>();

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none", className)}
    />
  );
}

export default ToastProvider;
