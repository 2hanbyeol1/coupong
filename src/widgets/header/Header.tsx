"use client";
import { memo } from "react";
import { ChevronLeft, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Avatar } from "@/entities/user/ui/Avatar";
import { SelectOrganizationButton } from "@/features/select-organization/ui/SelectOrganizationButton";
import { ROUTES } from "@/shared/config/routes";
import { cn } from "@/shared/lib/util/cn";
import { Logo } from "@/shared/ui";

interface HeaderProps {
  title?: string;
  /** 제목 위치: 왼쪽(뒤로 가기·그룹 버튼 옆, 기본) 또는 헤더 가운데 */
  titleAlign?: "left" | "center";
  /** 왼쪽 맨 앞에 작은 로고 (뒤로 가기 버튼이 없는 홈 같은 화면용) */
  withLogo?: boolean;
  withOrganizationButton?: boolean;
  withBackButton?: boolean;
  withSearchButton?: boolean;
  onBack?: () => void;
}

function Header({
  title,
  titleAlign = "left",
  withLogo,
  withOrganizationButton,
  withBackButton,
  withSearchButton,
  onBack,
}: HeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (window.history.length > 1) {
      router.back();
    } else {
      // 알림 등으로 이 화면부터 열려 돌아갈 기록이 없으면 홈으로
      router.replace(ROUTES.HOME);
    }
  };

  const isTitleCentered = titleAlign === "center";

  const handleSearch = () => {
    router.push(ROUTES.SEARCH());
  };

  return (
    <header className="bg-surface sticky top-0 z-50 flex h-12 min-h-12 w-full items-center justify-between px-4 py-1">
      {/* 그룹 이름이 길면 오른쪽 버튼을 밀어내지 않고 말줄임 */}
      <div
        className={cn(
          "flex min-w-0 items-center gap-2",
          withBackButton && "-ml-2",
        )}
      >
        {withLogo && (
          <span className="shrink-0">
            <Logo size={26} />
          </span>
        )}
        {withBackButton && (
          <button
            type="button"
            aria-label="뒤로 가기"
            className="cursor-pointer"
            onClick={handleBack}
          >
            <ChevronLeft className="stroke-dark" size={28} />
          </button>
        )}
        {withOrganizationButton && <SelectOrganizationButton />}
        {withOrganizationButton && title && !isTitleCentered && (
          <div className="text-light shrink-0 text-xl font-semibold">/</div>
        )}
        {title && !isTitleCentered && (
          <div className="shrink-0 text-xl font-semibold">{title}</div>
        )}
      </div>
      {/* 양옆 버튼과 상관없이 헤더 한가운데 (길면 말줄임) */}
      {title && isTitleCentered && (
        <div className="pointer-events-none absolute left-1/2 max-w-[60%] -translate-x-1/2 truncate text-xl font-semibold">
          {title}
        </div>
      )}
      <div className="flex shrink-0 items-center gap-4 pl-3">
        {withSearchButton && (
          <button
            type="button"
            aria-label="검색"
            onClick={handleSearch}
            className="cursor-pointer"
          >
            <Search className="stroke-dark/90 stroke-[2.5]" size={24} />
          </button>
        )}
        <Link href={ROUTES.PROFILE} aria-label="내 프로필">
          <Avatar size={28} />
        </Link>
      </div>
    </header>
  );
}

export default memo(Header);
