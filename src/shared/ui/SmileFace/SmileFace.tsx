interface SmileFaceProps {
  color: string;
  /** SVG 안에서 얼굴을 놓을 위치·크기 (얼굴 가운데가 (0,0), 폭은 약 16) */
  transform?: string;
}

/**
 * 그룹원 얼굴 등에 쓰는 웃는 얼굴 (두 눈 + 입)
 * 어디서든 같은 모양이 되도록 크기는 transform의 scale로만 바꿈
 */
function SmileFace({ color, transform }: SmileFaceProps) {
  return (
    <g transform={transform} fill={color}>
      <circle cx="-5.5" cy="-2.45" r="2.6" />
      <circle cx="5.5" cy="-2.45" r="2.6" />
      <path
        d="M-5.5 4.05Q0 9.05 5.5 4.05"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}

export default SmileFace;
