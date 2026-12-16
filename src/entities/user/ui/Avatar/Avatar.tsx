import { useQuery } from "@tanstack/react-query";
import { cva, VariantProps } from "class-variance-authority";

import Skeleton from "@/shared/ui/Skeleton";

import { getUserOption } from "../../api/query";
import { getProfileImageSource } from "../../lib/profile-image";
import { UserImage } from "../UserImage";

/** 불러오는 동안 같은 크기의 자리 */
const skeletonVariants = cva("shrink-0 rounded-full", {
  variants: {
    size: {
      16: "h-4 w-4",
      24: "h-6 w-6",
      28: "h-7 w-7",
      56: "h-14 w-14",
      80: "h-20 w-20",
    },
  },
  defaultVariants: {
    size: 24,
  },
});

interface AvatarProps extends VariantProps<typeof skeletonVariants> {
  userId?: string; // ""이면 본인 아바타
}

function Avatar({ size, userId = "" }: AvatarProps) {
  const {
    data: user,
    isPending,
    isError,
  } = useQuery({
    ...getUserOption(userId),
  });

  if (isPending) return <Skeleton className={skeletonVariants({ size })} />;
  if (isError) return <div>에러</div>;

  return (
    <UserImage
      source={getProfileImageSource(user.image_path)}
      size={size ?? 24}
      name={user.name}
    />
  );
}

export default Avatar;
