import { Logo } from "@/shared/ui";
import { CenteredView } from "@/shared/ui/CenteredView";

function Loading() {
  return (
    <CenteredView>
      <div
        role="status"
        aria-label="불러오는 중"
        className="animate-breathe motion-reduce:animate-none"
      >
        <Logo size={56} />
      </div>
    </CenteredView>
  );
}

export default Loading;
