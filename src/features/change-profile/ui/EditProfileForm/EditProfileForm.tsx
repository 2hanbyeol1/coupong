"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getUserOption,
  updateMyProfileOption,
} from "@/entities/user/api/query";
import { USER_QUERY_KEY } from "@/entities/user/api/query-key";
import { UserType } from "@/entities/user/api/type";
import { getProfileImageSource } from "@/entities/user/lib/profile-image";
import useToast from "@/shared/lib/hook/useToast";
import useToastAnchor from "@/shared/lib/hook/useToastAnchor";
import { Button } from "@/shared/ui";
import Skeleton from "@/shared/ui/Skeleton";

import {
  ImageDraft,
  isSameImage,
  revokeDraftUrl,
  toImageChange,
  toImageSource,
} from "../../lib/image-draft";
import { ChangeProfileFormValues, changeProfileSchema } from "../../lib/schema";
import { UserImageInput } from "../UserImageInput";

/**
 * 내 정보(프로필 이미지·이름) 수정
 * 바꾼 내용은 화면에만 두었다가 아래 수정 버튼을 누르면 한 번에 저장
 */
function EditProfileForm() {
  const { data: user, isPending, isError } = useQuery(getUserOption(""));

  if (isPending) return <EditProfileFormSkeleton />;
  if (isError || !user) return <div>에러</div>;

  return <EditProfileFormContent user={user} />;
}

function EditProfileFormContent({ user }: { user: UserType }) {
  const { addToast } = useToast();
  // 토스트가 하단 버튼을 가리지 않고 그 위에 뜨도록
  const toastAnchorRef = useToastAnchor<HTMLElement>();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isValid },
  } = useForm<ChangeProfileFormValues>({
    mode: "onChange",
    resolver: zodResolver(changeProfileSchema),
    defaultValues: { name: user.name },
  });
  // 고른 프로필 이미지, 아직 바꾸지 않았으면 null
  const [imageDraft, setImageDraft] = useState<ImageDraft | null>(null);

  // 다른 이미지를 고르거나 화면을 떠나면 이전에 고른 사진의 미리보기 주소를 정리
  useEffect(() => () => revokeDraftUrl(imageDraft), [imageDraft]);

  const { mutate: updateMyProfile, isPending } = useMutation({
    ...updateMyProfileOption(),
    onSuccess: (_, { name }) => {
      addToast({ message: "내 정보를 수정했어요" });
      // 헤더·그룹원 목록 등 다른 화면의 내 프로필도 함께 갱신
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY.ALL });
      setImageDraft(null);
      reset({ name: name ?? user.name });
    },
    onError: (error) => {
      addToast({ message: error.message });
    },
  });

  const currentImage = getProfileImageSource(user.image_path);
  const isNameChanged = watch("name") !== user.name;
  const isImageChanged = !!imageDraft && !isSameImage(imageDraft, currentImage);
  const canSubmit = (isNameChanged || isImageChanged) && isValid && !isPending;

  const submit = handleSubmit(({ name }) => {
    if (!canSubmit) return;
    updateMyProfile({
      name: isNameChanged ? name : undefined,
      image:
        isImageChanged && imageDraft ? toImageChange(imageDraft) : undefined,
      previousImagePath: user.image_path,
    });
  });

  return (
    <form onSubmit={submit} className="flex h-full flex-col">
      <div className="flex flex-1 flex-col items-center gap-10 overflow-y-auto px-6 pt-8 pb-6">
        <UserImageInput
          source={imageDraft ? toImageSource(imageDraft) : currentImage}
          userName={user.name}
          onChange={setImageDraft}
          disabled={isPending}
        />

        <label className="flex w-full flex-col gap-1">
          <span className="text-dark text-sm">이름</span>
          <input
            type="text"
            className="ring-light focus:ring-primary rounded-md px-4 py-2 ring-1 focus:ring-2"
            maxLength={8}
            autoComplete="off"
            disabled={isPending}
            {...register("name")}
          />
          {errors.name && (
            <p className="text-error text-sm">{errors.name.message}</p>
          )}
        </label>
      </div>

      {/* 화면 맨 아래에 고정 */}
      <div className="shrink-0 px-6 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <Button
          ref={toastAnchorRef}
          type="submit"
          size="lg"
          full
          disabled={!canSubmit}
        >
          {isPending ? "수정 중" : "수정"}
        </Button>
      </div>
    </form>
  );
}

function EditProfileFormSkeleton() {
  return (
    <div className="flex flex-col items-center gap-10 px-6 pt-8 pb-6">
      <Skeleton className="h-20 w-20 rounded-full" />
      <div className="flex w-full flex-col gap-1">
        <Skeleton className="w-8" textSize="sm" />
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
    </div>
  );
}

export default EditProfileForm;
