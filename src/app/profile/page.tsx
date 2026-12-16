import { LogoutButton } from "@/entities/auth/ui";
import { ThemeSetting } from "@/features/set-theme/ui/ThemeSetting";
import { ROUTES } from "@/shared/config/routes";
import { FullView } from "@/shared/ui/FullView";
import { Header } from "@/widgets/header";
import ProfileMenu from "@/widgets/profile/ui/ProfileMenu";
import ProfileMenuTitle from "@/widgets/profile/ui/ProfileMenuTitle";
import UserProfileWidget from "@/widgets/profile/ui/UserProfileWidget";

function ProfilePage() {
  return (
    <div className="relative">
      <Header title="" withBackButton />

      <FullView className="px-6 py-6" withHeader>
        <UserProfileWidget />
        <section className="mt-10">
          <ProfileMenuTitle title="설정" />
          <div className="flex flex-col">
            <ProfileMenu menu="내 그룹" link={ROUTES.PROFILE_ORGANIZATION} />
            <ProfileMenu menu="알림" link={ROUTES.PROFILE_NOTIFICATION} />
            <ThemeSetting />
          </div>
        </section>

        <LogoutButton className="mt-40" />
      </FullView>
    </div>
  );
}

export default ProfilePage;
