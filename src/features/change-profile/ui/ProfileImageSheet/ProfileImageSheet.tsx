"use client";
import { ChangeEvent, ReactNode, useState } from "react";
import { Camera, ImageIcon } from "lucide-react";

import { UserType } from "@/entities/user/api/type";
import {
  PROFILE_PRESETS,
  ProfileImageSource,
} from "@/entities/user/lib/profile-image";
import { UserImage } from "@/entities/user/ui/UserImage";
import { cn } from "@/shared/lib/util/cn";
import { BottomSheet, Button } from "@/shared/ui";

import {
  ImageDraft,
  revokeDraftUrl,
  toImageSource,
} from "../../lib/image-draft";

interface ProfileImageSheetProps {
  open: boolean;
  onClose: () => void;
  /** 지금 화면에 보이는 프로필 이미지 (시트를 열면 여기서 시작) */
  source: ProfileImageSource;
  userName: UserType["name"];
  /** 선택을 누르면 고른 이미지를 넘김 (저장은 화면의 수정 버튼으로) */
  onSelect: (draft: ImageDraft) => void;
}

const PREVIEW_SIZE = 144;
const OPTION_SIZE = 56;

/** 프로필 이미지 선택: 사진 찍기·앨범에서 고르기·웃는 얼굴 중에 고름 */
function ProfileImageSheet({
  open,
  onClose,
  source,
  userName,
  onSelect,
}: ProfileImageSheetProps) {
  // 시트 안에서 고른 것, 아직 아무것도 고르지 않았으면 null
  const [pick, setPick] = useState<ImageDraft | null>(null);

  /** 고른 것을 바꿈 (넘기지 않은 사진의 미리보기 주소는 정리) */
  const replacePick = (next: ImageDraft | null) => {
    revokeDraftUrl(pick);
    setPick(next);
  };

  const close = () => {
    replacePick(null);
    onClose();
  };

  const select = () => {
    if (!pick) return;
    // 넘긴 사진의 미리보기 주소는 받은 쪽에서 계속 쓰므로 정리하지 않음
    onSelect(pick);
    setPick(null);
    onClose();
  };

  const shown = pick ? toImageSource(pick) : source;

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 같은 사진을 다시 골라도 바뀐 것으로 알 수 있게 비워 둠
    event.target.value = "";
    if (!file) return;
    replacePick({ type: "photo", file, url: URL.createObjectURL(file) });
  };

  const footer = (
    <div className="flex gap-2">
      <Button
        color="light"
        size="lg"
        className="flex-1"
        disabled={shown.type === "none"}
        onClick={() => replacePick({ type: "none" })}
      >
        지우기
      </Button>
      <Button size="lg" className="flex-1" disabled={!pick} onClick={select}>
        선택
      </Button>
    </div>
  );

  const presetOption = (preset: (typeof PROFILE_PRESETS)[number]) => (
    <PresetOption
      key={preset.id}
      preset={preset}
      selected={shown.type === "preset" && shown.preset.id === preset.id}
      onSelect={() => replacePick({ type: "preset", presetId: preset.id })}
    />
  );

  return (
    <BottomSheet
      open={open}
      onClose={close}
      title="프로필 이미지 선택"
      footer={footer}
    >
      <div className="flex flex-col items-center gap-8 pt-2 pb-4">
        <UserImage source={shown} size={PREVIEW_SIZE} name={userName} />

        {/* 첫 칸은 사진 찍기·앨범, 나머지는 웃는 얼굴 (5칸 × 2줄) */}
        <div className="grid w-full max-w-sm grid-cols-5 justify-items-center gap-y-3">
          <PhotoOption
            label="사진 찍기"
            icon={<Camera className="stroke-ink" size={24} />}
            capture="user"
            onChange={handlePhotoChange}
          />
          {PROFILE_PRESETS.slice(0, 4).map(presetOption)}
          <PhotoOption
            label="앨범에서 고르기"
            icon={<ImageIcon className="stroke-ink" size={24} />}
            onChange={handlePhotoChange}
          />
          {PROFILE_PRESETS.slice(4).map(presetOption)}
        </div>
      </div>
    </BottomSheet>
  );
}

/** 사진을 고르는 동그란 버튼 (capture가 있으면 휴대폰에서 바로 카메라를 엶) */
function PhotoOption({
  label,
  icon,
  capture,
  onChange,
}: {
  label: string;
  icon: ReactNode;
  capture?: "user";
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label
      aria-label={label}
      className="bg-light has-focus-visible:ring-primary flex cursor-pointer items-center justify-center rounded-full has-focus-visible:ring-2"
      style={{ width: OPTION_SIZE, height: OPTION_SIZE }}
    >
      <input
        type="file"
        accept="image/*"
        capture={capture}
        className="sr-only"
        onChange={onChange}
      />
      {icon}
    </label>
  );
}

function PresetOption({
  preset,
  selected,
  onSelect,
}: {
  preset: (typeof PROFILE_PRESETS)[number];
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`${preset.name} 웃는 얼굴`}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "cursor-pointer rounded-full transition-shadow",
        selected && "ring-primary ring-offset-elevated ring-2 ring-offset-2",
      )}
    >
      <UserImage source={{ type: "preset", preset }} size={OPTION_SIZE} />
    </button>
  );
}

export default ProfileImageSheet;
