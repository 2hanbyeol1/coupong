import { ReactNode } from "react";

import { AddCouponButton } from "@/entities/coupon/ui/AddCouponButton";
import { Header } from "@/widgets/header";

function HomeLayout({ children }: { children: ReactNode }) {
  return (
    // 쿠폰이 적어도 목록 영역이 화면 아래까지 차서 빈 곳에서도 밀어 탭을 바꿀 수 있게
    <div className="relative flex min-h-dvh flex-col">
      <Header title="쿠폰함" withLogo withOrganizationButton withSearchButton />
      {children}
      <AddCouponButton />
    </div>
  );
}

export default HomeLayout;
