import Image from "next/image";

import { cn } from "@/shared/lib/util/cn";
import { SmileFace } from "@/shared/ui/SmileFace";

import { ProfileImageSource } from "../../lib/profile-image";

interface UserImageProps {
  source: ProfileImageSource;
  /** 지름(px) */
  size: number;
  /** 사진의 대체 텍스트 */
  name?: string;
  className?: string;
}

/**
 * 이미지가 없을 때의 사람 모양 (머리 + 어깨)
 * 어깨는 동그라미 아래로 넘치게 그려 잘린 모양이 되게 함
 * 회색 바탕보다 조금 짙은 색이라 다크 모드에서도 그대로 어울림
 */
function DefaultPerson() {
  return (
    <svg
      viewBox="0 0 100 100"
      width="100%"
      height="100%"
      className="fill-dark/35"
      aria-hidden
    >
      <circle cx="50" cy="40" r="17" />
      <ellipse cx="50" cy="100" rx="34" ry="36" />
    </svg>
  );
}

/**
 * 둥근 프로필 이미지: 사진, 웃는 얼굴, 또는 회색 바탕의 사람 아이콘
 * 어디서든(헤더, 그룹원 목록, 내 정보) 같은 모양이 되도록 이미지가 없을 때 모양도 여기서 정함
 */
function UserImage({ source, size, name = "", className }: UserImageProps) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full whitespace-nowrap",
        source.type === "none" && "bg-light",
        className,
      )}
      style={{
        width: size,
        height: size,
        backgroundColor:
          source.type === "preset" ? source.preset.background : undefined,
      }}
    >
      {source.type === "photo" && (
        <Image
          className="object-cover"
          src={source.url}
          alt={name}
          fill
          sizes={`${size}px`}
        />
      )}
      {source.type === "preset" && (
        // 그룹원 얼굴(로그인 화면)과 같은 얼굴
        <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden>
          <SmileFace
            color={source.preset.feature}
            transform="translate(12 12) scale(0.62)"
          />
        </svg>
      )}
      {source.type === "none" && <DefaultPerson />}
    </div>
  );
}

export default UserImage;
