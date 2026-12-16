import { getSupabasePublicImageUrl } from "@/shared/lib/util/image";

import { UserType } from "../api/type";

export const USER_IMAGE_BUCKET = "user-image";

/**
 * 사진 대신 고를 수 있는 웃는 얼굴 (모양은 같고 색만 다름)
 * background: 얼굴 바탕, feature: 눈·입 (같은 계열의 짙은 색)
 * image_path에 `preset:<id>`로 저장하므로 id는 바꾸지 말 것
 */
export const PROFILE_PRESETS = [
  { id: "green", name: "초록", background: "#CFEBDD", feature: "#2E7D5B" },
  { id: "peach", name: "주황", background: "#FFDCC9", feature: "#B5562D" },
  { id: "blue", name: "파랑", background: "#DBE5FF", feature: "#4064B8" },
  { id: "pink", name: "분홍", background: "#FBD9E6", feature: "#B23A6B" },
  { id: "purple", name: "보라", background: "#E6DDFB", feature: "#6A4BB5" },
  { id: "yellow", name: "노랑", background: "#FBEFC2", feature: "#A27A12" },
  { id: "teal", name: "청록", background: "#CDEEF0", feature: "#1F7F86" },
  { id: "gray", name: "회색", background: "#E3E5EA", feature: "#4B5563" },
] as const;

export type ProfilePreset = (typeof PROFILE_PRESETS)[number];
export type ProfilePresetId = ProfilePreset["id"];

const PRESET_PREFIX = "preset:";

/** 프로필에 보여줄 것: 없음(기본 모양) / 웃는 얼굴 / 사진 */
export type ProfileImageSource =
  | { type: "none" }
  | { type: "preset"; preset: ProfilePreset }
  | { type: "photo"; url: string };

export const toPresetImagePath = (presetId: ProfilePresetId) =>
  `${PRESET_PREFIX}${presetId}`;

/** 저장소에 올린 사진 파일의 경로인지 (웃는 얼굴이나 빈 값이 아닌지) */
export const isUploadedImagePath = (
  imagePath: UserType["image_path"],
): imagePath is string => !!imagePath && !imagePath.startsWith(PRESET_PREFIX);

export function getProfileImageSource(
  imagePath: UserType["image_path"],
): ProfileImageSource {
  if (!imagePath) return { type: "none" };

  if (imagePath.startsWith(PRESET_PREFIX)) {
    const presetId = imagePath.slice(PRESET_PREFIX.length);
    const preset = PROFILE_PRESETS.find(({ id }) => id === presetId);
    // 없어진 얼굴이면 기본 모양으로
    return preset ? { type: "preset", preset } : { type: "none" };
  }

  const url = getSupabasePublicImageUrl(USER_IMAGE_BUCKET, imagePath).data
    .publicUrl;
  return { type: "photo", url };
}
