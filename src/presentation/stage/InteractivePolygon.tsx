import { useCallback, type KeyboardEvent } from 'react';
import type { CoordinatePoint, PolygonPoints } from '../../domain/schema/manifest.schema';
import { formatPolygonPoints } from './stageUtils';
import { useStageGeometryContext } from './UnifiedSvgStage';

export interface InteractivePolygonProps {
  readonly points: PolygonPoints;
  readonly ariaLabel: string;
  readonly isHovered: boolean;
  readonly isSelected?: boolean;
  readonly dimmed?: boolean;
  readonly strokeColor?: string;
  readonly strokeRestColor?: string;
  readonly fillHoverColor?: string;
  readonly fillRestColor?: string;
  readonly onHoverChange: (hovered: boolean) => void;
  readonly onActivate: () => void;
  readonly anchor?: CoordinatePoint;
  readonly badgeTitle?: string;
  readonly badgeSubtitle?: string;
  readonly statusDotColor?: string;
  readonly showBadgeAtRest?: boolean;
  readonly hideBadge?: boolean;
  readonly testId?: string;
}

export function InteractivePolygon({
  points,
  ariaLabel,
  isHovered,
  isSelected = false,
  dimmed = false,
  strokeColor = '#C5A880',
  strokeRestColor = 'rgba(245, 242, 235, 0.22)',
  fillHoverColor = 'rgba(197, 168, 128, 0.22)',
  fillRestColor = 'rgba(197, 168, 128, 0.03)',
  onHoverChange,
  onActivate,
  anchor,
  badgeTitle,
  badgeSubtitle,
  statusDotColor,
  showBadgeAtRest = false,
  hideBadge = false,
  testId,
}: InteractivePolygonProps) {
  const stageGeometry = useStageGeometryContext();
  const active = isHovered || isSelected;
  const serializedPoints = formatPolygonPoints(points);

  const handleActivate = useCallback(() => {
    stageGeometry?.notifyPolygonClick(points);
    onActivate();
  }, [stageGeometry, points, onActivate]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<SVGPolygonElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleActivate();
      } else if (event.key === ' ') {
        event.preventDefault();
      }
    },
    [handleActivate],
  );

  const handleKeyUp = useCallback(
    (event: KeyboardEvent<SVGPolygonElement>) => {
      if (event.key === ' ') {
        event.preventDefault();
        handleActivate();
      }
    },
    [handleActivate],
  );

  const showBadge = !hideBadge && Boolean(anchor && badgeTitle && (active || showBadgeAtRest));

  // Estimate clean pill width based on longest text line
  const titleLen = badgeTitle ? badgeTitle.length : 0;
  const subLen = badgeSubtitle ? badgeSubtitle.length : 0;
  const maxChars = Math.max(titleLen, subLen);
  const pillWidth = Math.max(126, Math.min(310, maxChars * 8.2 + (statusDotColor ? 42 : 28)));
  const pillHeight = badgeSubtitle ? 52 : 34;

  const groupOpacity = dimmed && !active ? 0.72 : 1;

  return (
    <g style={{ opacity: groupOpacity, transition: 'opacity 180ms ease-out' }}>
      <polygon
        points={serializedPoints}
        role="button"
        tabIndex={0}
        aria-label={ariaLabel}
        data-testid={testId}
        data-hovered={active ? 'true' : 'false'}
        className="svg-hotspot-poly"
        fill={active ? fillHoverColor : fillRestColor}
        stroke={active ? strokeColor : strokeRestColor}
        strokeWidth={active ? 2.25 : 1}
        vectorEffect="non-scaling-stroke"
        onPointerEnter={() => onHoverChange(true)}
        onPointerLeave={() => onHoverChange(false)}
        onFocus={() => onHoverChange(true)}
        onBlur={() => onHoverChange(false)}
        onClick={handleActivate}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
      />

      {showBadge && anchor && badgeTitle && (
        <g
          transform={`translate(${anchor[0]}, ${anchor[1]})`}
          pointerEvents="none"
          aria-hidden="true"
        >
          <rect
            x={-pillWidth / 2}
            y={-pillHeight / 2}
            width={pillWidth}
            height={pillHeight}
            rx={2}
            fill="rgba(18, 18, 17, 0.88)"
            stroke={active ? strokeColor : 'rgba(245, 242, 235, 0.22)'}
            strokeWidth={active ? 1.5 : 1}
          />
          {statusDotColor && (
            <circle
              cx={-pillWidth / 2 + 16}
              cy={badgeSubtitle ? -7 : 0}
              r={4.5}
              fill={statusDotColor}
            />
          )}
          <text
            x={statusDotColor ? -pillWidth / 2 + 28 : 0}
            y={badgeSubtitle ? -5 : 4}
            textAnchor={statusDotColor ? 'start' : 'middle'}
            fill="#F5F2EB"
            fontFamily="var(--font-sans)"
            fontSize="13"
            fontWeight="600"
            letterSpacing="0.03em"
          >
            {badgeTitle}
          </text>
          {badgeSubtitle && (
            <text
              x={statusDotColor ? -pillWidth / 2 + 28 : 0}
              y={14}
              textAnchor={statusDotColor ? 'start' : 'middle'}
              fill={active ? '#C5A880' : '#B8B2A6'}
              fontFamily="var(--font-sans)"
              fontSize="11.5"
              fontWeight="500"
            >
              {badgeSubtitle}
            </text>
          )}
        </g>
      )}
    </g>
  );
}
