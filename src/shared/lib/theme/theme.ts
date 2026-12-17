export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = "theme";

/** 브라우저 상단바(PWA 상태 표시줄) 색 (globals.css의 --color-surface와 같게) */
export const THEME_COLOR = { light: "#ffffff", dark: "#141414" } as const;

const isTheme = (value: unknown): value is Theme =>
  THEMES.includes(value as Theme);

export function getStoredTheme(): Theme {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : "system";
  } catch {
    return "system";
  }
}

export function storeTheme(theme: Theme) {
  try {
    if (theme === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // 저장할 수 없으면(사생활 보호 모드 등) 이번 방문 동안만 적용
  }
}

const systemDarkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

/** 고른 테마를 화면에 적용 (system이면 기기 설정을 따름) */
export function applyTheme(theme: Theme) {
  const isDark =
    theme === "dark" || (theme === "system" && systemDarkQuery().matches);
  document.documentElement.classList.toggle("dark", isDark);
  syncThemeColor();
}

/** 지금 열려 있는 시트·모달 수 */
let openBackdropCount = 0;

/** 시트·모달 배경(globals.css의 --color-backdrop)의 불투명도 */
function getBackdropAlpha() {
  const alpha = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(
      "--backdrop-opacity",
    ),
  );
  return Number.isFinite(alpha) ? alpha : 0;
}

/** #rrggbb 색에 검정을 덮은 색 (keep: 원래 밝기를 남기는 비율) */
function darken(hex: string, keep: number) {
  const channels = [1, 3, 5].map((start) =>
    Math.round(parseInt(hex.slice(start, start + 2), 16) * keep)
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${channels.join("")}`;
}

/**
 * 상단바 색을 현재 테마에 맞추고, 열린 시트·모달이 있으면 그 배경만큼 어둡게 함
 * (상단바는 화면 밖이라 배경이 덮지 못하므로 색을 직접 바꿔 덮인 것처럼 보이게 함)
 */
function syncThemeColor() {
  const isDark = document.documentElement.classList.contains("dark");
  // 배경이 여러 겹 열리면 겹친 만큼 더 어두워짐
  const keep = (1 - getBackdropAlpha()) ** openBackdropCount;
  const color = darken(isDark ? THEME_COLOR.dark : THEME_COLOR.light, keep);
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", color));
}

/** 시트·모달 배경 한 겹만큼 상단바를 어둡게 덮음 (되돌리는 함수 반환) */
export function dimStatusBar() {
  openBackdropCount += 1;
  syncThemeColor();
  return () => {
    openBackdropCount -= 1;
    syncThemeColor();
  };
}

/** 기기 설정이 바뀔 때 호출 (해제 함수 반환) */
export function subscribeSystemTheme(onChange: () => void) {
  const query = systemDarkQuery();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * 첫 화면을 그리기 전에 테마를 적용하는 스크립트 (<head>에 인라인으로 넣음)
 * React가 뜬 뒤에 적용하면 흰 화면이 잠깐 번쩍이므로 미리 실행
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
