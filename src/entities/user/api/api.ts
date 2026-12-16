import { getAuthUser } from "@/entities/auth/api/api";
import createBrowserClient from "@/shared/lib/supabase/client";

import { getUserErrorMessage } from "../lib/error";
import {
  isUploadedImagePath,
  ProfilePresetId,
  toPresetImagePath,
  USER_IMAGE_BUCKET,
} from "../lib/profile-image";

import { UserType } from "./type";

const USER_TABLE = "users";
const USER_GROUP_TABLE = "user_organization";

export async function getSessionUser() {
  const user = await getAuthUser();
  return getUserById(user.id);
}

export async function getUserById(userId: UserType["user_id"]) {
  const supabase = createBrowserClient();
  const { data, error } = await supabase
    .from(USER_TABLE)
    .select("*")
    .eq("user_id", userId)
    .single();
  if (error) {
    console.error(`사용자 정보 조회 중 에러 발생: ${error.message}`);
    throw Error(getUserErrorMessage(error) ?? "사용자 정보 조회에 실패했어요");
  }
  return data;
}

export async function getUserGroups({
  page,
  limit,
}: {
  page: number;
  limit: number;
}) {
  const user = await getAuthUser();
  const supabase = createBrowserClient();

  const { data, error } = await supabase
    .from(USER_GROUP_TABLE)
    .select(
      `
        *,
        organizations (*)
      `,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (error) {
    console.error("사용자 그룹 조회 에러:", error);
    throw new Error("사용자 그룹을 가져오는데 실패했어요");
  }

  const { count, error: countError } = await supabase
    .from(USER_GROUP_TABLE)
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (countError) {
    console.error("사용자 그룹 카운트 조회 에러:", countError);
    throw new Error("사용자 그룹의 개수를 가져오는데 실패했어요");
  }
  return { data, hasNext: (count ?? 0) > page * limit };
}

export async function updateUserProfile(newProfile: Partial<UserType>) {
  const supabase = createBrowserClient();
  const user = await getAuthUser();
  const { error } = await supabase
    .from(USER_TABLE)
    .update(newProfile)
    .eq("user_id", user.id);

  if (error) {
    console.error("사용자 정보 수정 에러:", error);
    // *
    throw new Error(
      getUserErrorMessage(error) ?? "사용자 정보 수정에 실패했어요",
    );
  }
}

async function uploadUserImage(userId: string, imageFile: File) {
  const supabase = createBrowserClient();

  const { data, error } = await supabase.storage
    .from(USER_IMAGE_BUCKET)
    .upload(`${userId}/${crypto.randomUUID()}`, imageFile);

  if (error) {
    console.error(
      `사용자 프로필 이미지를 업로드하는 중 에러 발생: ${error.message}`,
    );
    throw new Error("사용자 프로필 이미지 업로드에 실패했어요");
  }
  return data.path;
}

/** 프로필 이미지를 바꿀 내용: 지우기 / 웃는 얼굴 / 새 사진 */
export type UserImageChange =
  | { type: "none" }
  | { type: "preset"; presetId: ProfilePresetId }
  | { type: "photo"; file: File };

/**
 * 내 정보(이름·프로필 이미지)를 한 번에 바꿈 (바꾸지 않을 것은 빼고 넘김)
 * 프로필 이미지를 바꾸면 이전에 올린 사진 파일은 더 쓰지 않으므로 지움 (지우지 못해도 성공으로 봄)
 */
export async function updateMyProfile({
  name,
  image,
  previousImagePath,
}: {
  name?: UserType["name"];
  image?: UserImageChange;
  previousImagePath: UserType["image_path"];
}) {
  const user = await getAuthUser();
  const newProfile: Partial<UserType> = {};
  if (name !== undefined) newProfile.name = name;
  if (image) {
    newProfile.image_path =
      image.type === "photo"
        ? await uploadUserImage(user.id, image.file)
        : image.type === "preset"
          ? toPresetImagePath(image.presetId)
          : null;
  }

  await updateUserProfile(newProfile);

  if (
    image &&
    isUploadedImagePath(previousImagePath) &&
    previousImagePath !== newProfile.image_path
  ) {
    const supabase = createBrowserClient();
    const { error } = await supabase.storage
      .from(USER_IMAGE_BUCKET)
      .remove([previousImagePath]);
    if (error) {
      console.error(
        `이전 프로필 이미지 파일을 지우는 중 에러 발생: ${error.message}`,
      );
    }
  }
}
