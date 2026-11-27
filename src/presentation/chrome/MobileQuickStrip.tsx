import { formatArea, type AreaUnit } from '../../domain/formatting/unitCurrency';
import { t } from '../../domain/i18n/dictionary';
import { resolveText } from '../../domain/i18n/resolveText';
import type {
  LocaleCode,
  ProjectManifestV1,
  RoomStyleId,
  UnitStatus,
} from '../../domain/schema/manifest.schema';
import type { SpatialState } from '../../domain/state/spatialFsm';

const STATUS_COLOR_MAP: Record<UnitStatus, string> = {
  available: '#6E8F78',
  reserved: '#B58E5C',
  sold: '#6B6862',
};

export interface MobileQuickStripProps {
  readonly manifest: ProjectManifestV1;
  readonly state: SpatialState;
  readonly locale: LocaleCode;
  readonly areaUnit: AreaUnit;
  readonly onHoverFloor: (floorId: string | null) => void;
  readonly onSelectFloor: (floorId: string) => void;
  readonly onHoverUnit: (unitId: string | null) => void;
  readonly onSelectUnit: (floorId: string, unitId: string) => void;
  readonly onHoverRoom: (roomId: string | null) => void;
  readonly onSelectRoom: (roomId: string, style?: RoomStyleId, furnished?: boolean) => void;
}

export function MobileQuickStrip({
  manifest,
  state,
  locale,
  areaUnit,
  onHoverFloor,
  onSelectFloor,
  onHoverUnit,
  onSelectUnit,
  onHoverRoom,
  onSelectRoom,
}: MobileQuickStripProps) {
  if (state.step === 'ROOM_VIEW') {
    return null;
  }

  return (
    <nav
      aria-label={t(locale, 'quickSelectLabel')}
      data-testid="mobile-quick-strip"
      className="safe-bottom-pad border-t border-[var(--border-hairline)] bg-[rgba(18,18,17,0.95)] px-3 pt-2.5 md:hidden"
    >
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {state.step === 'TOWER' &&
          [...manifest.floors]
            .sort((a, b) => b.number - a.number)
            .map((floor) => {
              const active = state.hoveredFloorId === floor.id;
              return (
                <button
                  key={floor.id}
                  type="button"
                  data-testid={`mobile-floor-${floor.id}`}
                  onPointerEnter={() => onHoverFloor(floor.id)}
                  onPointerLeave={() => onHoverFloor(null)}
                  onFocus={() => onHoverFloor(floor.id)}
                  onBlur={() => onHoverFloor(null)}
                  onClick={() => onSelectFloor(floor.id)}
                  className={`inline-flex min-h-11 min-w-11 shrink-0 items-center border px-3 text-xs whitespace-nowrap interactive-surface cursor-pointer ${
                    active
                      ? 'border-[var(--accent-brass)] bg-[var(--accent-brass-fill)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  }`}
                >
                  {resolveText(floor.label, locale)}
                </button>
              );
            })}

        {state.step === 'FLOOR_PLATE' &&
          manifest.units
            .filter((u) => u.floorId === state.floorId)
            .map((unit) => {
              const active = state.hoveredUnitId === unit.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  data-testid={`mobile-unit-${unit.id}`}
                  onPointerEnter={() => onHoverUnit(unit.id)}
                  onPointerLeave={() => onHoverUnit(null)}
                  onFocus={() => onHoverUnit(unit.id)}
                  onBlur={() => onHoverUnit(null)}
                  onClick={() => onSelectUnit(state.floorId, unit.id)}
                  className={`inline-flex min-h-11 min-w-11 shrink-0 items-center gap-2 border px-3 text-xs whitespace-nowrap tabular-nums interactive-surface cursor-pointer ${
                    active
                      ? 'border-[var(--accent-brass)] bg-[var(--accent-brass-fill)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: STATUS_COLOR_MAP[unit.status] }}
                  />
                  <span>
                    {unit.code} · {unit.typology}
                  </span>
                </button>
              );
            })}

        {state.step === 'APARTMENT_3D' &&
          (() => {
            const unit = manifest.units.find((u) => u.id === state.unitId);
            const template = unit ? manifest.unitTemplates[unit.templateId] : undefined;
            if (!unit || !template) return null;

            return template.roomHotspots
              .filter((r) => unit.roomIds.includes(r.roomId))
              .map((room) => {
                const active = state.hoveredRoomId === room.roomId;
                const gallery = manifest.roomGalleries[room.roomId];
                return (
                  <button
                    key={room.roomId}
                    type="button"
                    data-testid={`mobile-room-${room.roomId}`}
                    onPointerEnter={() => onHoverRoom(room.roomId)}
                    onPointerLeave={() => onHoverRoom(null)}
                    onFocus={() => onHoverRoom(room.roomId)}
                    onBlur={() => onHoverRoom(null)}
                    onClick={() =>
                      onSelectRoom(room.roomId, gallery?.defaultStyle ?? 'modern-luxury', true)
                    }
                    className={`inline-flex min-h-11 min-w-11 shrink-0 items-center gap-2 border px-3 text-xs whitespace-nowrap tabular-nums interactive-surface cursor-pointer ${
                      active
                        ? 'border-[var(--accent-brass)] bg-[var(--accent-brass-fill)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{resolveText(room.label, locale)}</span>
                    <span className="text-[var(--text-secondary)]">
                      {formatArea(room.areaSqm, areaUnit, locale)}
                    </span>
                  </button>
                );
              });
          })()}
      </div>
    </nav>
  );
}
