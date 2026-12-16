"use client";
import { useState } from "react";
import { Plus } from "lucide-react";

import { UserType } from "@/entities/user/api/type";
import { ProfileImageSource } from "@/entities/user/lib/profile-image";
import { UserImage } from "@/entities/user/ui/UserImage";
import { cn } from "@/shared/lib/util/cn";

import { ImageDraft } from "../../lib/image-draft";
import { ProfileImageSheet } from "../ProfileImageSheet";

interface UserImageInputProps {
  /** 보여줄 프로필 이미지 (고른 것이 있으면 그것) */
  source: ProfileImageSource;
  userName: UserType["name"];
  onChange: (draft: ImageDraft) => void;
  disabled?: boolean;
  className?: string;
}

const SIZE = 80;

/** 프로필 이미지, 누르면 프로필 이미지 선택 시트를 엶 */
function UserImageInput({
  source,
  userName,
  onChange,
  disabled,
  className,
}: UserImageInputProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsSheetOpen(true)}
        disabled={disabled}
        aria-label="프로필 이미지 바꾸기"
        className={cn(
          "relative cursor-pointer rounded-full duration-200 hover:-translate-y-1.5 disabled:cursor-default disabled:hover:translate-y-0",
          className,
        )}
      >
        <UserImage source={source} size={SIZE} name={userName} />
        <span className="bg-light border-surface absolute right-0 bottom-0 flex h-[22px] w-[22px] items-center justify-center rounded-full border-2">
          <Plus className="stroke-ink" size={12} strokeWidth={2.75} />
        </span>
      </button>

      <ProfileImageSheet
        open={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        source={source}
        userName={userName}
        onSelect={onChange}
      />
    </>
  );
}

export default UserImageInput;
