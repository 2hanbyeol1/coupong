"use client";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { getUserOption } from "@/entities/user/api/query";
import { Avatar } from "@/entities/user/ui/Avatar";
import { ROUTES } from "@/shared/config/routes";
import Skeleton from "@/shared/ui/Skeleton";

/** 프로필 이미지·이름 한 줄, 누르면 내 정보(이미지·이름 바꾸기)로 */
function UserProfileWidget() {
  const { data: user, isPending } = useQuery(getUserOption(""));

  return (
    <Link
      href={ROUTES.PROFILE_ME}
      className="hover:bg-light/40 -mx-2 flex items-center gap-4 rounded-xl px-2 py-2"
    >
      <Avatar size={56} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {isPending ? (
          <Skeleton className="w-16" textSize="xl" />
        ) : (
          <span className="truncate text-xl font-semibold">{user?.name}</span>
        )}
        <span className="text-dark text-sm">프로필 이미지 · 이름 변경</span>
      </div>
      <ChevronRight className="stroke-dark shrink-0" size={20} />
    </Link>
  );
}

export default UserProfileWidget;
