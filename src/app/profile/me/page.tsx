import { EditProfileForm } from "@/features/change-profile/ui/EditProfileForm";
import { FullView } from "@/shared/ui/FullView";
import { Header } from "@/widgets/header";

function MyInfoPage() {
  return (
    <div className="relative">
      <Header title="내 정보" titleAlign="center" withBackButton />
      <FullView withHeader>
        <EditProfileForm />
      </FullView>
    </div>
  );
}

export default MyInfoPage;
