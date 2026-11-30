interface LogoProps {
  size: number;
}

/** 꼭지점이 (0,0)에서 아래(줄기 쪽)를 향하는 하트 모양 잎 */
const HEART_PATH =
  "M0 0C-7-6-21-13-21-26C-21-35-14-40-7-39C-3-38.5-1-36 0-33C1-36 3-38.5 7-39C14-40 21-35 21-26C21-13 7-6 0 0Z";

/** 함께 쓰는 사람마다 다른 색의 잎 (로그인 화면의 나·친구·엄마 색과 같은 계열) */
const LEAVES = [
  { rotate: 0, leaf: "#D5EBDF", face: "#3F7D5C" },
  { rotate: -110, leaf: "#F8DDD0", face: "#B35F3E" },
  { rotate: 110, leaf: "#DEE5FC", face: "#4A62B8" },
] as const;

/** 잎마다 웃는 얼굴이 있는 세잎클로버 */
function Logo({ size }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="로고"
    >
      <path
        d="M50 54Q54 74 45 93"
        fill="none"
        stroke="#A9D3BC"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <g transform="translate(50 52)">
        {LEAVES.map(({ rotate, leaf, face }) => (
          <g
            key={rotate}
            transform={`rotate(${rotate}) translate(0 -3) scale(0.9)`}
          >
            {/* 같은 색 테두리로 하트 모서리를 둥글게 */}
            <path
              d={HEART_PATH}
              fill={leaf}
              stroke={leaf}
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* 잎이 기울어도 얼굴은 똑바로 */}
            <g
              transform={`translate(0 -22) rotate(${-rotate}) translate(0 22)`}
            >
              <circle cx="-5.5" cy="-24" r="2.6" fill={face} />
              <circle cx="5.5" cy="-24" r="2.6" fill={face} />
              <path
                d="M-5.5 -17.5Q0 -12.5 5.5 -17.5"
                fill="none"
                stroke={face}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

export default Logo;
