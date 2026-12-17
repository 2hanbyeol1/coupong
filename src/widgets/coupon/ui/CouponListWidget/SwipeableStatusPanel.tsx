"use client";
import { ReactNode, useRef } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  PanInfo,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";

import {
  COUPON_LIST_STATUSES,
  CouponListStatus,
} from "@/entities/coupon/lib/status";
import useSlideDirection from "@/shared/lib/hook/useSlideDirection";

const SWIPE_DISTANCE_RATIO = 0.2; // 너비의 20% 이상 끌면 넘김
const SWIPE_VELOCITY = 500; // px/s 이상으로 빠르게 쓸면 넘김
const DRAG_ELASTIC = 0.5; // 옆 탭이 있는 쪽: 손가락의 절반만큼 따라옴
const EDGE_ELASTIC = 0.15; // 옆 탭이 없는 쪽: 고무줄처럼 조금만 끌림
const SLIDE_TRANSITION = {
  type: "tween",
  ease: [0.2, 0.8, 0.2, 1],
  duration: 0.3,
} as const;

/** 1: 오른쪽 탭으로 (새 목록이 오른쪽에서 들어옴), -1: 왼쪽 탭으로 */
const PANEL_VARIANTS = {
  enter: (direction: number) => ({ x: `${direction * 100}%` }),
  center: { x: 0 },
  exit: (direction: number) => ({ x: `${-direction * 100}%` }),
};

interface SwipeableStatusPanelProps {
  value: CouponListStatus;
  onChange: (status: CouponListStatus) => void;
  children: ReactNode;
}

/**
 * 좌우로 밀어서 탭을 바꾸는 목록 영역
 * 탭을 눌러 바꿀 때도 같은 방향으로 목록이 미끄러져 들어옴
 */
function SwipeableStatusPanel({
  value,
  onChange,
  children,
}: SwipeableStatusPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // 끌다가 놓은 자리의 쿠폰이 눌리지 않게
  const didDragRef = useRef(false);
  const x = useMotionValue(0);
  const shouldReduceMotion = useReducedMotion();
  const transition = shouldReduceMotion ? { duration: 0 } : SLIDE_TRANSITION;

  const index = COUPON_LIST_STATUSES.indexOf(value);
  const direction = useSlideDirection(index);
  const prevStatus = COUPON_LIST_STATUSES[index - 1];
  const nextStatus = COUPON_LIST_STATUSES[index + 1];

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    { offset, velocity }: PanInfo,
  ) => {
    const width = containerRef.current?.offsetWidth ?? 0;
    const isFlickBack =
      Math.sign(velocity.x) === -Math.sign(offset.x) &&
      Math.abs(velocity.x) > SWIPE_VELOCITY;
    const isSwipe =
      !isFlickBack &&
      (Math.abs(offset.x) > width * SWIPE_DISTANCE_RATIO ||
        Math.abs(velocity.x) > SWIPE_VELOCITY);
    const target = offset.x < 0 ? nextStatus : prevStatus;

    if (isSwipe && target) onChange(target);
    // 끌린 만큼 남은 거리는 바깥이 제자리로, 목록 교체는 안쪽이 맡아 한 번에 이어짐
    animate(x, 0, transition);
  };

  return (
    // 부모가 세로 flex면 남은 높이를 모두 차지 (빈 곳에서도 밀 수 있게)
    <div ref={containerRef} className="flex flex-1 flex-col overflow-x-clip">
      <motion.div
        className="relative flex-1 [&_a]:[-webkit-user-drag:none] [&_img]:[-webkit-user-drag:none]"
        style={{ x }}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{
          left: nextStatus ? DRAG_ELASTIC : EDGE_ELASTIC,
          right: prevStatus ? DRAG_ELASTIC : EDGE_ELASTIC,
        }}
        dragMomentum={false}
        onPointerDownCapture={() => {
          didDragRef.current = false;
        }}
        onDragStart={() => {
          didDragRef.current = true;
        }}
        onDragEnd={handleDragEnd}
        onClickCapture={(e) => {
          if (!didDragRef.current) return;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div
            key={value}
            role="tabpanel"
            custom={direction}
            variants={PANEL_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            transition={transition}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default SwipeableStatusPanel;
