import { ReactNode, useId } from "react";

interface LogoProps {
  size: number;
  /** 로딩용: 클로버 면만 제자리에서 돎 (두께는 오른쪽 아래에 그대로) */
  spinning?: boolean;
}

/** 아래쪽 끝이 (0,0) 근처에서 뭉툭하게 끝나는 하트 모양 잎 */
const HEART_PATH =
  "M-6-5C-12-9-21-15-21-26C-21-35-14-40-7-39C-3-38.5-1-36 0-33C1-36 3-38.5 7-39C14-40 21-35 21-26C21-15 12-9 6-5C3-3-3-3-6-5Z";

/**
 * 나중에 그린 잎이 앞으로 오도록 왼쪽 → 오른쪽 → 위 순서
 * shadedSide: 왼쪽 위에서 드는 빛을 등지는 쪽 절반 (잎 좌표 기준, 1이면 +x쪽)
 */
const LEAVES = [
  { rotate: -120, shadedSide: -1 },
  { rotate: 120, shadedSide: 1 },
  { rotate: 0, shadedSide: 1 },
] as const;

/**
 * 잎 세 개가 모이는 점(돌릴 때의 중심) 위치와, 잎 하나의 위치·크기
 * 잎이 120°씩 고르게 놓여 있어 이 점을 중심으로 돌리면 흔들리지 않음
 * (위 잎이 더 길어서, 클로버 전체가 가운데 보이도록 이 점은 살짝 아래에 있음)
 */
const CLOVER_CENTER_X = 50;
const CLOVER_CENTER_Y = 54.75;
const CLOVER_CENTER = `translate(${CLOVER_CENTER_X} ${CLOVER_CENTER_Y})`;
const LEAF_PLACEMENT = "translate(0 1) scale(1.02)";

/** 잎맥을 따라 접힌 쪽이 어두워지는 정도와, 접힌 선의 부드러움 */
const FOLD_OPACITY = 0.2;
const FOLD_SOFTNESS = 1.5;

const SHADOW_COLOR = "#0B3D27";

/**
 * 기울이기: 왼쪽 위 ↔ 오른쪽 아래 대각선 방향으로 TILT_SQUASH만큼 눌러
 * 왼쪽 위를 바라보는 듯하게 하고, 오른쪽 아래로 TILT_DEPTH만큼 잎 두께를 쌓음
 */
const TILT_SQUASH = 0.86;
const TILT_DEPTH = 2.2;
const TILT_DEPTH_LAYERS = 6;
const TILT_EDGE_COLOR = "#1C5A3E";

const tiltMatrix = (() => {
  const diagonal = 1 + (TILT_SQUASH - 1) / 2;
  const shear = (TILT_SQUASH - 1) / 2;
  return `matrix(${diagonal} ${shear} ${shear} ${diagonal} 0 0)`;
})();
const TILT_TRANSFORM = `${CLOVER_CENTER} ${tiltMatrix} translate(${-CLOVER_CENTER_X} ${-CLOVER_CENTER_Y})`;

/** 두께 한 겹씩 오른쪽 아래로 밀어 낼 거리 (먼 겹부터 그림) */
const TILT_DEPTH_OFFSETS = Array.from(
  { length: TILT_DEPTH_LAYERS },
  (_, index) =>
    (TILT_DEPTH * (TILT_DEPTH_LAYERS - index)) / TILT_DEPTH_LAYERS / Math.SQRT2,
);

const leafTransform = (rotate: number) =>
  `${CLOVER_CENTER} rotate(${rotate}) ${LEAF_PLACEMENT}`;

/** 잎 하나 (같은 색·그라데이션 테두리로 하트 모서리를 둥글게) */
function Leaf({ rotate, color }: { rotate: number; color: string }) {
  return (
    <g transform={leafTransform(rotate)}>
      <path
        d={HEART_PATH}
        fill={color}
        stroke={color}
        strokeWidth="5"
        strokeLinejoin="round"
      />
    </g>
  );
}

/**
 * 잎이 모이는 점을 중심으로 안의 내용을 계속 돌림
 * - 중심을 (0,0)으로 옮긴 뒤 돌리고 되돌려서, 기울인 좌표 안에서도 중심이 정확함
 * - SVG 자체 애니메이션(animateTransform)은 페이지 로딩이 끝나야 시작해서
 *   로딩 화면에서는 멈춰 있으므로 CSS 애니메이션을 씀
 * - 같은 때 그려지므로 여러 군데에 써도 함께 돎
 */
function Spin({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  if (!enabled) return children;
  return (
    <g transform={CLOVER_CENTER}>
      <g className="animate-spin motion-reduce:animate-none">
        <g transform={`translate(${-CLOVER_CENTER_X} ${-CLOVER_CENTER_Y})`}>
          {children}
        </g>
      </g>
    </g>
  );
}

/** 3D로 살짝 왼쪽 위를 바라보는, 잎마다 잎맥을 따라 접힌 그림자가 있는 초록 세잎클로버 */
function Logo({ size, spinning = false }: LogoProps) {
  // 한 화면에 로고가 여럿이어도(헤더 + 에러 화면 등) 그라데이션·마스크 id가 겹치지 않게
  // (url(#...) 안에서 깨지지 않도록 영문·숫자만 남김)
  const idPrefix = `logo-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const gradientId = `${idPrefix}-gradient`;
  const shadowId = `${idPrefix}-shadow`;
  const cloverMaskId = `${idPrefix}-mask`;
  const leafMaskId = (index: number) => `${idPrefix}-leaf-${index}`;
  const foldGradientId = (side: number) => `${idPrefix}-fold-${side}`;

  return (
    <svg
      width={size}
      height={size}
      // 기울이고 두께를 더한 클로버가 가운데 오도록 살짝 옮긴 영역
      viewBox="4.25 7.15 92 92"
      role="img"
      aria-label="로고"
    >
      <defs>
        {/*
          잎 끝(클로버 가운데)이 짙고 바깥으로 갈수록 밝아지는 그라데이션
          잎 좌표 기준이라 잎이 돌아가도 늘 가운데 쪽이 짙음
        */}
        <radialGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="-2"
          r="42"
        >
          <stop offset="0" stopColor="#257552" />
          <stop offset="0.5" stopColor="#3AA073" />
          <stop offset="1" stopColor="#4BB482" />
        </radialGradient>

        {/* 잎 가운데 선(x=0)을 지나면서 한쪽 절반이 어두워지는 그라데이션 */}
        {[1, -1].map((side) => (
          <linearGradient
            key={side}
            id={foldGradientId(side)}
            gradientUnits="userSpaceOnUse"
            x1={-FOLD_SOFTNESS * side}
            y1="0"
            x2={FOLD_SOFTNESS * 2 * side}
            y2="0"
          >
            <stop offset="0" stopColor={SHADOW_COLOR} stopOpacity="0" />
            <stop
              offset="1"
              stopColor={SHADOW_COLOR}
              stopOpacity={FOLD_OPACITY}
            />
          </linearGradient>
        ))}

        {/* 접힌 그림자가 제 잎 밖으로 넘치지 않게 */}
        {LEAVES.map(({ rotate }, index) => (
          <mask key={rotate} id={leafMaskId(index)}>
            <Leaf rotate={rotate} color="#fff" />
          </mask>
        ))}

        {/* 그림자가 클로버 바깥으로 번지지 않게 */}
        <mask id={cloverMaskId}>
          {LEAVES.map(({ rotate }) => (
            <Leaf key={rotate} rotate={rotate} color="#fff" />
          ))}
        </mask>

        <filter id={shadowId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      {/* 3D로 살짝 왼쪽 위를 바라보도록 기울이고, 오른쪽 아래로 잎 두께를 쌓음 */}
      <g transform={TILT_TRANSFORM}>
        {TILT_DEPTH_OFFSETS.map((offset) => (
          <g key={offset} transform={`translate(${offset} ${offset})`}>
            <Spin enabled={spinning}>
              <rect
                width="100"
                height="100"
                fill={TILT_EDGE_COLOR}
                mask={`url(#${cloverMaskId})`}
              />
            </Spin>
          </g>
        ))}

        <Spin enabled={spinning}>
          <g mask={`url(#${cloverMaskId})`}>
            {LEAVES.map(({ rotate, shadedSide }, index) => (
              <g key={rotate}>
                {/* 앞 잎이 뒤 잎에 드리우는 흐린 그림자로 잎을 구분 */}
                {index > 0 && (
                  <g filter={`url(#${shadowId})`} opacity="0.6">
                    <Leaf rotate={rotate} color={SHADOW_COLOR} />
                  </g>
                )}
                <Leaf rotate={rotate} color={`url(#${gradientId})`} />
                <g mask={`url(#${leafMaskId(index)})`}>
                  <rect
                    transform={leafTransform(rotate)}
                    x="-30"
                    y="-50"
                    width="60"
                    height="55"
                    fill={`url(#${foldGradientId(shadedSide)})`}
                  />
                </g>
              </g>
            ))}
          </g>
        </Spin>
      </g>
    </svg>
  );
}

export default Logo;
