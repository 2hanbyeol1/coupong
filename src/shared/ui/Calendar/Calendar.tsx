"use client";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  animate,
  motion,
  PanInfo,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/shared/lib/util/cn";
import { parseDateInputValue, toDateInputValue } from "@/shared/lib/util/date";

interface CalendarProps {
  /** 선택된 날짜 (YYYY-MM-DD) */
  value?: string;
  /** 고를 수 있는 가장 이른 날짜 (YYYY-MM-DD) */
  min?: string;
  onSelect: (value: string) => void;
}

/** day: 날짜 고르기, year·month: 년도·월을 따로 골라 멀리 있는 달로 바로 이동 */
type CalendarView = "day" | "year" | "month";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
/** 고를 수 있는 첫 해부터 몇 년치까지 고를 수 있는지 (3열 × 10줄) */
const YEAR_OPTION_COUNT = 30;

const SWIPE_DISTANCE_RATIO = 0.2; // 너비의 20% 이상 끌면 넘김
const SWIPE_VELOCITY = 500; // px/s 이상으로 빠르게 쓸면 넘김
const EDGE_ELASTIC = 0.2; // 더 넘길 달이 없을 때 고무줄처럼 덜 끌리는 정도
const SLIDE_TRANSITION = {
  type: "tween",
  ease: [0.2, 0.8, 0.2, 1],
  duration: 0.3,
} as const;

const getMonthStart = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

/** 한 달씩 넘기거나, 년도·월을 따로 골라 이동하며 날짜를 고르는 달력 */
function Calendar({ value = "", min, onSelect }: CalendarProps) {
  const minDate = min ? parseDateInputValue(min) : null;
  const minMonth = minDate ? getMonthStart(minDate) : null;
  // 선택된 날짜가 있으면 그 달, 없으면 고를 수 있는 첫 달(또는 이번 달)부터 표시
  const [viewMonth, setViewMonth] = useState(() =>
    getMonthStart(parseDateInputValue(value) ?? minDate ?? new Date()),
  );
  const [view, setView] = useState<CalendarView>("day");

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();

  // 고를 수 있는 첫 해(min 또는 올해)부터 30년치 (보고 있는 해가 더 이르면 그 해부터)
  const baseYear = minDate?.getFullYear() ?? new Date().getFullYear();
  const lastYearOption = baseYear + YEAR_OPTION_COUNT - 1;
  const firstYearOption = Math.min(baseYear, year);
  const yearOptions = Array.from(
    { length: lastYearOption - firstYearOption + 1 },
    (_, index) => firstYearOption + index,
  );

  const isBeforeMin = (date: Date) => !!minMonth && date < minMonth;
  const canGoPrev = !minMonth || viewMonth > minMonth;
  const canGoNext = year < lastYearOption || month < 11;

  // 넘기는 애니메이션이 끝난 뒤 바뀌므로, 그 사이 달이 바뀌어도 맞게 이전 값 기준으로 계산
  const moveMonth = (offset: number) =>
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1),
    );

  // 년도 → 월 순서로 고르고, 고르는 중에 다시 누르면 날짜 달력으로 돌아감
  const togglePicker = () =>
    setView((prev) => (prev === "day" ? "year" : "day"));

  const handleYearSelect = (selectedYear: number) => {
    const next = new Date(selectedYear, month, 1);
    // 같은 월이 고를 수 없는 달이면 고를 수 있는 첫 달로
    setViewMonth(minMonth && next < minMonth ? minMonth : next);
    setView("month");
  };

  const handleMonthSelect = (selectedMonth: number) => {
    setViewMonth(new Date(year, selectedMonth, 1));
    setView("day");
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <HeaderButton
          isActive={view !== "day"}
          onClick={togglePicker}
          ariaLabel={`${year}년 ${month + 1}월, 년도와 월 고르기`}
        >
          {year}년 {String(month + 1).padStart(2, "0")}월
        </HeaderButton>
        <div className={cn("flex items-center", view !== "day" && "invisible")}>
          <MonthNavButton
            onClick={() => moveMonth(-1)}
            disabled={!canGoPrev}
            ariaLabel="이전 달"
          >
            <ChevronLeft size={20} />
          </MonthNavButton>
          <MonthNavButton
            onClick={() => moveMonth(1)}
            disabled={!canGoNext}
            ariaLabel="다음 달"
          >
            <ChevronRight size={20} />
          </MonthNavButton>
        </div>
      </div>

      {/* 보기를 바꿔도 시트 높이가 출렁이지 않도록 날짜 달력(6주) 높이를 유지 */}
      <div className="min-h-73">
        {view === "year" && (
          <OptionGrid
            options={yearOptions.map((optionYear) => ({
              key: optionYear,
              label: `${optionYear}년`,
              isSelected: optionYear === year,
              isDisabled: isBeforeMin(new Date(optionYear, 11, 1)),
              onClick: () => handleYearSelect(optionYear),
            }))}
            scrollable
          />
        )}

        {view === "month" && (
          <OptionGrid
            options={Array.from({ length: 12 }, (_, optionMonth) => ({
              key: optionMonth,
              label: `${optionMonth + 1}월`,
              isSelected: optionMonth === month,
              isDisabled: isBeforeMin(new Date(year, optionMonth, 1)),
              onClick: () => handleMonthSelect(optionMonth),
            }))}
          />
        )}

        {view === "day" && (
          <>
            <div className="mb-1 grid grid-cols-7 text-center">
              {WEEKDAYS.map((weekday, index) => (
                <span
                  key={weekday}
                  className={cn(
                    "py-1 text-xs",
                    index === 0 ? "text-error" : "text-dark",
                  )}
                >
                  {weekday}
                </span>
              ))}
            </div>
            <MonthSwiper
              year={year}
              month={month}
              value={value}
              min={min}
              canGoPrev={canGoPrev}
              canGoNext={canGoNext}
              onMove={moveMonth}
              onSelect={onSelect}
            />
          </>
        )}
      </div>
    </div>
  );
}

interface MonthGridProps {
  year: number;
  month: number;
  value: string;
  min?: string;
  onSelect: (value: string) => void;
}

/**
 * 날짜 칸을 좌우로 끌어 이전·다음 달로 넘기는 영역
 * 양옆에 이전·다음 달을 미리 그려 두고, 끄는 만큼 따라 움직이다가 충분히 끌면 넘김
 */
function MonthSwiper({
  year,
  month,
  canGoPrev,
  canGoNext,
  onMove,
  ...gridProps
}: MonthGridProps & {
  canGoPrev: boolean;
  canGoNext: boolean;
  onMove: (offset: 1 | -1) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isSlidingRef = useRef(false);
  // 끌다가 날짜 칸 위에서 손을 떼도 그 날짜가 골라지지 않도록 기록
  const didDragRef = useRef(false);
  const [isSliding, setIsSliding] = useState(false);
  const x = useMotionValue(0);
  const shouldReduceMotion = useReducedMotion();
  const transition = shouldReduceMotion ? { duration: 0 } : SLIDE_TRANSITION;

  const slideTo = async (offset: 1 | -1) => {
    if (isSlidingRef.current) return;

    isSlidingRef.current = true;
    setIsSliding(true);

    const width = containerRef.current?.offsetWidth ?? 0;
    await animate(x, -offset * width, transition);

    // 새 달 기준으로 다시 그린 직후 위치를 되돌려야 깜빡이지 않음
    flushSync(() => onMove(offset));
    x.set(0);

    isSlidingRef.current = false;
    setIsSliding(false);
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    { offset, velocity }: PanInfo,
  ) => {
    const width = containerRef.current?.offsetWidth ?? 0;
    const direction = offset.x < 0 ? 1 : -1;
    // 끌던 방향과 반대로 튕기면 넘기지 않음
    const isFlickBack =
      Math.sign(velocity.x) === -Math.sign(offset.x) &&
      Math.abs(velocity.x) > SWIPE_VELOCITY;
    const isSwipe =
      !isFlickBack &&
      (Math.abs(offset.x) > width * SWIPE_DISTANCE_RATIO ||
        Math.abs(velocity.x) > SWIPE_VELOCITY);
    const canMove = direction === 1 ? canGoNext : canGoPrev;

    if (isSwipe && canMove) {
      slideTo(direction);
      return;
    }
    animate(x, 0, transition);
  };

  const months = [
    { offset: -1, isVisible: canGoPrev },
    { offset: 0, isVisible: true },
    { offset: 1, isVisible: canGoNext },
  ];

  return (
    // 날짜 달력 6주 높이로 고정해, 주 수가 다른 달로 넘겨도 높이가 출렁이지 않음
    <div ref={containerRef} className="relative h-66 overflow-hidden">
      <motion.div
        className={cn(
          "relative h-full w-full select-none",
          !isSliding && "cursor-grab active:cursor-grabbing",
        )}
        style={{ x }}
        drag={isSliding ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{
          left: canGoNext ? 1 : EDGE_ELASTIC,
          right: canGoPrev ? 1 : EDGE_ELASTIC,
        }}
        dragMomentum={false}
        onPointerDownCapture={() => {
          didDragRef.current = false;
        }}
        onDragStart={() => {
          didDragRef.current = true;
        }}
        onDragEnd={handleDragEnd}
        onClickCapture={(event) => {
          if (!didDragRef.current) return;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {months.map(({ offset, isVisible }) => {
          if (!isVisible) return null;
          const monthDate = new Date(year, month + offset, 1);

          return (
            <div
              key={toDateInputValue(monthDate)}
              className="absolute top-0 h-full w-full"
              style={{ left: `${offset * 100}%` }}
              aria-hidden={offset !== 0}
              inert={offset !== 0}
            >
              <MonthGrid
                year={monthDate.getFullYear()}
                month={monthDate.getMonth()}
                {...gridProps}
              />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

/** 한 달치 날짜 칸 */
function MonthGrid({ year, month, value, min, onSelect }: MonthGridProps) {
  const today = toDateInputValue(new Date());
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  return (
    <div className="grid grid-cols-7 content-start text-center">
      {cells.map((day, index) => {
        if (day === null) return <span key={`empty-${index}`} />;

        const date = toDateInputValue(new Date(year, month, day));
        const isSelected = date === value;
        const isToday = date === today;
        // YYYY-MM-DD는 문자열 비교로 날짜 순서를 비교할 수 있음
        const isDisabled = !!min && date < min;

        return (
          <div key={date} className="flex justify-center">
            <button
              type="button"
              onClick={() => onSelect(date)}
              disabled={isDisabled}
              aria-pressed={isSelected}
              aria-label={`${year}년 ${month + 1}월 ${day}일`}
              className={cn(
                "relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-base transition-colors",
                isSelected
                  ? "bg-primary-fill font-semibold text-white"
                  : "hover:bg-light",
                isDisabled && "text-ink/20 cursor-default hover:bg-transparent",
              )}
            >
              {/* 오늘은 숫자 위에 점으로 표시 */}
              {isToday && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1 left-1/2 size-1 -translate-x-1/2 rounded-full",
                    isSelected ? "bg-white" : "bg-primary-fill",
                  )}
                />
              )}
              {day}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function MonthNavButton({
  onClick,
  disabled,
  ariaLabel,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className="text-primary flex h-9 w-9 cursor-pointer items-center justify-center rounded-full disabled:cursor-default disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function HeaderButton({
  isActive,
  onClick,
  ariaLabel,
  children,
}: {
  isActive: boolean;
  onClick: () => void;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-expanded={isActive}
      aria-live="polite"
      className={cn(
        "-ml-2 flex h-9 cursor-pointer items-center gap-0.5 rounded-full px-2 text-base font-semibold transition-colors",
        isActive ? "bg-light" : "hover:bg-light",
      )}
    >
      {children}
      <ChevronDown
        size={16}
        className={cn("transition-transform", isActive && "rotate-180")}
        aria-hidden
      />
    </button>
  );
}

interface Option {
  key: number;
  label: string;
  isSelected: boolean;
  isDisabled: boolean;
  onClick: () => void;
}

/**
 * 년도·월 목록 (3열)
 * scrollable이면 달력 높이 안에서 스크롤되고, 처음 열 때 고른 항목이 보이도록 스크롤
 */
function OptionGrid({
  options,
  scrollable = false,
}: {
  options: Option[];
  scrollable?: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  // 처음 열 때 고른 항목이 가려져 있으면 가운데로 스크롤
  useEffect(() => {
    const container = scrollRef.current;
    const selected = selectedRef.current;
    if (!container || !selected) return;
    container.scrollTop =
      selected.offsetTop - (container.clientHeight - selected.clientHeight) / 2;
  }, []);

  const grid = (
    <div className="grid grid-cols-3 gap-2">
      {options.map(({ key, label, isSelected, isDisabled, onClick }) => (
        <button
          key={key}
          ref={isSelected ? selectedRef : undefined}
          type="button"
          onClick={onClick}
          disabled={isDisabled}
          aria-pressed={isSelected}
          className={cn(
            "flex h-14 cursor-pointer items-center justify-center rounded-full text-base transition-colors",
            isSelected
              ? "bg-primary-fill font-semibold text-white"
              : "hover:bg-light",
            isDisabled && "text-ink/20 cursor-default hover:bg-transparent",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );

  if (!scrollable) return grid;

  return (
    // 4줄 반만 보여 아래에 더 있다는 것을 알 수 있게 함
    <div
      ref={scrollRef}
      className="relative h-72 overflow-y-auto overscroll-contain"
    >
      {grid}
    </div>
  );
}

export default Calendar;
