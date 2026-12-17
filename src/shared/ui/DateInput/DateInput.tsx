"use client";
import { forwardRef, useId, useState } from "react";
import { CalendarDays } from "lucide-react";

import { cn } from "@/shared/lib/util/cn";

import { BottomSheet } from "../BottomSheet";
import { Calendar } from "../Calendar";

import { formatDateDigits, toDateDigits } from "./dateDigits";

interface DateInputProps {
  label: string;
  /** 날짜를 고르는 시트의 제목 (기본: label) */
  sheetTitle?: string;
  required?: boolean;
  name?: string;
  /** 고른 날짜 (YYYY-MM-DD), 없으면 빈 문자열 */
  value?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** 고를 수 있는 가장 이른 날짜 (YYYY-MM-DD) */
  min?: string;
  errorMessage?: string;
  /** 라벨을 화면에서 숨김 (스크린 리더에는 읽힘) */
  hideLabel?: boolean;
}

/** 날짜 입력칸, 누르면 바텀시트에서 달력으로 고름 */
const DateInput = forwardRef<HTMLButtonElement, DateInputProps>(
  (
    {
      label,
      sheetTitle = label,
      required,
      name,
      value = "",
      onChange,
      onBlur,
      min,
      errorMessage,
      hideLabel,
    },
    ref,
  ) => {
    const id = useId();
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const valueDigits = toDateDigits(value);
    const displayValue = valueDigits ? formatDateDigits(valueDigits) : "";

    const openSheet = () => setIsSheetOpen(true);

    const closeSheet = () => {
      setIsSheetOpen(false);
      onBlur?.();
    };

    // 달력에서 고르면 값을 넣고 닫음
    const handleSelect = (date: string) => {
      onChange(date);
      closeSheet();
    };

    return (
      <div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor={id}
            className={cn(
              "text-dark text-start text-sm",
              hideLabel && "sr-only",
            )}
          >
            {label}
            {required && <span className="text-error"> *</span>}
          </label>
          <button
            id={id}
            ref={ref}
            name={name}
            type="button"
            onClick={openSheet}
            aria-haspopup="dialog"
            // 입력칸에서 Enter로 넘어왔을 때 비어 있으면 바로 달력을 열 수 있도록 표시
            data-empty={!displayValue}
            className="ring-light focus:ring-primary flex w-full cursor-pointer items-center justify-between rounded-md py-2 pr-3 pl-4 text-start ring-1 focus:ring-2"
          >
            <span className={cn(displayValue ? "text-ink" : "text-ink/30")}>
              {displayValue || "YYYY년 MM월 DD일"}
            </span>
            <CalendarDays className="text-dark" size={20} aria-hidden />
          </button>
        </div>
        <div className="text-error mt-1 text-start">{errorMessage}</div>

        <BottomSheet
          open={isSheetOpen}
          onClose={closeSheet}
          // 제목을 달력과 같은 너비(max-w-sm) 안에서 왼쪽 정렬해 달력 왼쪽 끝과 맞춤
          title={
            <h2 className="w-full max-w-sm text-start text-lg font-semibold">
              {sheetTitle}
            </h2>
          }
        >
          <Calendar value={value} min={min} onSelect={handleSelect} />
        </BottomSheet>
      </div>
    );
  },
);

DateInput.displayName = "DateInput";

export default DateInput;
