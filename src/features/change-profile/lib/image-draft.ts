import { UserImageChange } from "@/entities/user/api/api";
import {
  PROFILE_PRESETS,
  ProfileImageSource,
} from "@/entities/user/lib/profile-image";

/** 고른 프로필 이미지 (새 사진은 미리보기 주소도 함께, 다 쓰면 URL.revokeObjectURL로 정리) */
export type ImageDraft =
  | Exclude<UserImageChange, { type: "photo" }>
  | { type: "photo"; file: File; url: string };

export const toImageSource = (draft: ImageDraft): ProfileImageSource => {
  if (draft.type === "photo") return { type: "photo", url: draft.url };
  if (draft.type === "none") return { type: "none" };
  const preset = PROFILE_PRESETS.find(({ id }) => id === draft.presetId);
  return preset ? { type: "preset", preset } : { type: "none" };
};

/** 지금 이미지와 같은 것을 골랐는지 (새 사진은 늘 다름) */
export const isSameImage = (draft: ImageDraft, current: ProfileImageSource) => {
  if (draft.type === "none") return current.type === "none";
  if (draft.type === "preset")
    return current.type === "preset" && current.preset.id === draft.presetId;
  return false;
};

export const toImageChange = (draft: ImageDraft): UserImageChange =>
  draft.type === "photo" ? { type: "photo", file: draft.file } : draft;

export const revokeDraftUrl = (draft: ImageDraft | null) => {
  if (draft?.type === "photo") URL.revokeObjectURL(draft.url);
};
