"use client";
import { ReactNode, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  PanInfo,
  useDragControls,
} from "framer-motion";

import useMediaQuery from "@/shared/lib/hook/useMediaQuery";
import useToastAnchor from "@/shared/lib/hook/useToastAnchor";
import useToastAtScreenBottom from "@/shared/lib/hook/useToastAtScreenBottom";
import useDimStatusBar from "@/shared/lib/theme/useDimStatusBar";
import { cn } from "@/shared/lib/util/cn";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  /** 제목 줄 오른쪽 끝에 놓이는 요소 (더보기 버튼 등) */
  headerAction?: ReactNode;
  /** 내용이 길어 스크롤돼도 아래에 고정되는 영역 (버튼 등) */
  footer?: ReactNode;
  /** false면 손잡이·끌기·바깥·ESC로 닫히지 않음 (등록 중처럼 닫으면 안 될 때) */
  dismissible?: boolean;
  className?: string;
}

/** 이만큼(px) 끌어내리거나 이 속도(px/s)보다 빠르게 내리면 닫힘 */
const CLOSE_DRAG_OFFSET = 120;
const CLOSE_DRAG_VELOCITY = 500;

const SHEET_TRANSITION = {
  type: "spring",
  damping: 34,
  stiffness: 380,
} as const;

/** 태블릿(globals.css의 --breakpoint-tablet) 이상에서는 가운데 뜨는 모달로 보여줌 */
const MODAL_MEDIA_QUERY = "(min-width: 768px)";

const MODAL_MOTION = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 60 },
  transition: { duration: 0.2, ease: "easeOut" },
} as const;

const SHEET_MOTION = {
  initial: { y: "100%" },
  animate: { y: 0 },
  exit: { y: "100%" },
  transition: SHEET_TRANSITION,
} as const;

/**
 * 화면 아래에서 올라오는 시트
 * - 손잡이를 누르거나, 손잡이·제목 영역을 아래로 끌거나, 바깥을 누르거나, ESC를 누르면 닫힘
 * - 태블릿·데스크탑처럼 넓은 화면에서는 가운데 뜨는 모달로 보여줌 (손잡이·끌기 없이 바깥·ESC로 닫힘)
 * - 폼이나 transform이 걸린 화면 안에서 써도 화면 전체를 덮도록 body에 렌더링
 *   (폼 밖에 그려지므로 시트 안 버튼이 폼을 제출하지 않음)
 */
function BottomSheet({
  open,
  onClose,
  title,
  headerAction,
  children,
  footer,
  dismissible = true,
  className,
}: BottomSheetProps) {
  const titleId = useId();
  const dragControls = useDragControls();
  const isModal = useMediaQuery(MODAL_MEDIA_QUERY);
  // 열려 있는 동안 토스트가 시트 내용을 가리지 않게,
  // 아래에서 올라오는 시트는 윗변 바로 위에, 가운데 모달은 화면 맨 아래에 띄움
  const toastAnchorRef = useToastAnchor<HTMLDivElement>();
  useToastAtScreenBottom(open && isModal);
  useDimStatusBar(open);
  const [isMounted, setIsMounted] = useState(false);
  const requestClose = () => {
    if (dismissible) onClose();
  };
  // 열려 있는 동안 onClose가 바뀌어도 아래 효과를 다시 걸지 않도록 최신 값만 참조
  const requestCloseRef = useRef(requestClose);
  requestCloseRef.current = requestClose;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 열려 있는 동안 뒤 화면이 스크롤되지 않게 막고, ESC로 닫기
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") requestCloseRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleDragEnd = (_: PointerEvent, info: PanInfo) => {
    if (
      info.offset.y > CLOSE_DRAG_OFFSET ||
      info.velocity.y > CLOSE_DRAG_VELOCITY
    ) {
      requestClose();
    }
  };

  if (!isMounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="bottom-sheet-backdrop"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-backdrop fixed inset-0 z-50"
            onClick={requestClose}
          />
          <motion.div
            key="bottom-sheet-panel"
            ref={isModal ? undefined : toastAnchorRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            {...(isModal ? MODAL_MOTION : SHEET_MOTION)}
            // 내용을 스크롤할 때는 끌리지 않도록 손잡이·제목 영역에서만 끌기 시작
            drag={dismissible && !isModal ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={handleDragEnd}
            className={cn(
              "bg-elevated fixed z-50 flex max-h-[85dvh] flex-col",
              isModal
                ? // transform은 애니메이션이 쓰므로 inset-0 + m-auto로 가운데 정렬
                  "inset-0 m-auto h-fit w-[calc(100vw-4rem)] max-w-md rounded-3xl pt-6 shadow-lg"
                : "inset-x-0 bottom-0 w-full rounded-t-3xl shadow-[0_-8px_32px_rgba(0,0,0,0.12)]",
              className,
            )}
          >
            {/* 손잡이와 제목 사이 간격은 제목이 아닌 헤더에서 gap으로 잡음 */}
            <div
              onPointerDown={
                isModal ? undefined : (event) => dragControls.start(event)
              }
              className={cn(
                "relative flex shrink-0 flex-col gap-5 px-5",
                !isModal && "cursor-grab touch-none active:cursor-grabbing",
              )}
            >
              {/* 누르면 닫히는 손잡이 (누를 영역은 막대보다 넓게), 모달에서는 없음 */}
              {!isModal && (
                <button
                  type="button"
                  onClick={requestClose}
                  disabled={!dismissible}
                  aria-label="닫기"
                  className="mx-auto flex h-6 w-16 cursor-pointer items-center justify-center"
                >
                  <span className="bg-ink/15 h-1 w-10 rounded-full" />
                </button>
              )}
              {title &&
                (typeof title === "string" ? (
                  <h2
                    id={titleId}
                    className="pb-1 text-center text-xl font-semibold"
                  >
                    {title}
                  </h2>
                ) : (
                  <div id={titleId} className="flex justify-center pb-1">
                    {title}
                  </div>
                ))}
              {headerAction && (
                // 버튼을 누를 때 시트 끌기가 시작되지 않도록 막음
                <div
                  onPointerDown={(event) => event.stopPropagation()}
                  className="absolute right-3 bottom-1 flex h-7 cursor-auto items-center"
                >
                  {headerAction}
                </div>
              )}
            </div>
            {/* 패딩 안쪽까지 스크롤 영역이라, 칸 바깥으로 그려지는 포커스 테두리도 잘리지 않음 */}
            <div
              className={cn(
                "flex min-h-0 flex-col overflow-y-auto overscroll-contain px-5 pt-3",
                !footer && "pb-[max(1.25rem,env(safe-area-inset-bottom))]",
              )}
            >
              {children}
            </div>
            {footer && (
              <div className="shrink-0 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                {footer}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default BottomSheet;
