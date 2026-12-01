import { Logo } from "@/shared/ui";
import { CenteredView } from "@/shared/ui/CenteredView";

function Loading() {
  return (
    <CenteredView>
      <div
        role="status"
        aria-label="불러오는 중"
        // 잎이 모이는 점(로고 안 50%, 53%)을 중심으로 돌려야 흔들리지 않음
        className="size-14 origin-[50%_53%] animate-spin motion-reduce:animate-none"
      >
        <Logo size={56} />
      </div>
    </CenteredView>
  );
}

export default Loading;
