import { ReactNode } from "react";

interface InfoMessageProps {
  title: string;
  description: string;
  /** 설명 아래에 보여줄 버튼 등 */
  action?: ReactNode;
}

function InfoMessage({ title, description, action }: InfoMessageProps) {
  return (
    <div className="flex flex-col items-center justify-center px-3 pt-6 pb-6">
      <div className="mb-1 text-base font-medium">{title}</div>
      <div className="text-dark text-center text-sm leading-relaxed whitespace-pre-line">
        {description}
      </div>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export default InfoMessage;
