import { parseDateInputValue } from "@/shared/lib/util/date";

/** 앞의 0을 뗀 월·일 (08 → 8) */
export const trimLeadingZero = (value: string) =>
  value ? String(Number(value)) : "";

/** "2026년 8월 1일" 모양으로 표시 (YYYYMMDD 숫자) */
export const formatDateDigits = (digits: string) =>
  `${digits.slice(0, 4)}년 ${trimLeadingZero(digits.slice(4, 6))}월 ${trimLeadingZero(digits.slice(6, 8))}일`;

/** YYYY-MM-DD → YYYYMMDD, 날짜가 아니면 빈 문자열 */
export const toDateDigits = (value: string) =>
  parseDateInputValue(value) ? value.replace(/-/g, "") : "";
