"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { SelectedOrganization } from "@/entities/organization/ui/SelectedOrganization";
import { cn } from "@/shared/lib/util/cn";

import { MyOrganizationList } from "../MyOrganizationList";

/** 빠르게 시작해 부드럽게 멈춤 */
const UNFOLD_EASE = [0.32, 0.72, 0, 1] as const;

const PANEL_TRANSITION = {
  height: { duration: 0.28, ease: UNFOLD_EASE },
  opacity: { duration: 0.08 },
} as const;

const PANEL_EXIT = {
  height: 0,
  opacity: 0,
  transition: {
    height: { duration: 0.22, ease: UNFOLD_EASE },
    opacity: { duration: 0.08, delay: 0.14 },
  },
} as const;

const BACKDROP_MOTION = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2 },
} as const;

function SelectOrganizationButton() {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => {
    setIsOpen((prev) => !prev);
  };

  const close = () => {
    setIsOpen(false);
  };

  // 열려 있는 동안 뒤 화면이 스크롤되지 않게 막고, ESC로 닫기
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        className="flex min-w-0 cursor-pointer items-center gap-1"
        onClick={toggle}
      >
        <SelectedOrganization className="text-primary min-w-0 cursor-pointer items-center gap-1 truncate text-xl font-semibold" />
        <ChevronDown
          className={cn(
            "stroke-primary/80 shrink-0 duration-200",
            isOpen && "-rotate-180",
          )}
          size={20}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          // 헤더 아래 화면만 어둡게 덮고, 누르면 닫힘 (헤더는 그대로 보임)
          <motion.div
            key="organization-panel-backdrop"
            aria-hidden
            {...BACKDROP_MOTION}
            className="bg-backdrop absolute top-full left-0 h-dvh w-full"
            onClick={close}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isOpen && (
          <OrganizationPanel key="organization-panel" onSelect={close} />
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * 헤더 아랫변에서 펼쳐지는 그룹 목록: 패널은 제자리에 두고 높이만 늘려 가려진 부분을 드러냄
 * - 목록을 불러오는 중에 내용 높이가 바뀌어도 끝에서 튀지 않도록, 내용 높이를 계속 재서 따라감
 * - 높이 0일 때 그림자만 남아 보이지 않도록 처음·끝에 짧게 투명도도 바꿈
 */
function OrganizationPanel({ onSelect }: { onSelect: () => void }) {
  const [contentHeight, setContentHeight] = useState(0);

  const contentRef = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(() => {
      setContentHeight(element.offsetHeight);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: contentHeight, opacity: 1 }}
      exit={PANEL_EXIT}
      transition={PANEL_TRANSITION}
      // 그림자가 위로 번져 헤더에 비치지 않게 윗변 위쪽은 잘라냄
      className="bg-elevated absolute top-full left-0 w-full overflow-hidden rounded-b-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] [clip-path:inset(0_-48px_-48px_-48px)]"
    >
      {/* 여백은 안쪽에 두어야 높이 0에서 완전히 접힘 */}
      <div ref={contentRef} className="flex flex-col gap-4 px-6 py-8">
        <div className="text-xl font-semibold">그룹을 선택해 주세요</div>
        <MyOrganizationList className="pb-2" onSelect={onSelect} />
      </div>
    </motion.div>
  );
}

export default SelectOrganizationButton;
