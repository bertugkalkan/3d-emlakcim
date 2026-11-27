import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INVENTORY_FILTERS,
  filterAndSortUnits,
} from '@/application/useInventoryFilter';
import { ProjectManifestV1Schema, type ProjectManifestV1 } from '@/domain/schema/manifest.schema';
import { ContextInfoCard } from '@/presentation/chrome/ContextInfoCard';
import { InventoryDrawer } from '@/presentation/chrome/InventoryDrawer';
import { MobileQuickStrip } from '@/presentation/chrome/MobileQuickStrip';
import { RoomStyleToolbar } from '@/presentation/chrome/RoomStyleToolbar';
import { TopEditorialBar } from '@/presentation/chrome/TopEditorialBar';
import { ApartmentIsoStage } from '@/presentation/stage/ApartmentIsoStage';
import { DoubleBufferedRoomViewer } from '@/presentation/stage/DoubleBufferedRoomViewer';
import { FloorPlateStage } from '@/presentation/stage/FloorPlateStage';
import { TowerStage } from '@/presentation/stage/TowerStage';

const manifestRaw = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'public/data/vespera-bosphorus.v1.json'), 'utf8'),
) as unknown;
const manifest: ProjectManifestV1 = ProjectManifestV1Schema.parse(manifestRaw);

const noop = () => {};

describe('M3 Stage & M4 Chrome UI Components (SSR Markup Verification)', () => {
  it('renders TowerStage inside single SVG viewBox="0 0 1600 900" with 1st to 7th floor hotspots', () => {
    const html = renderToStaticMarkup(
      <TowerStage
        manifest={manifest}
        locale="tr"
        hoveredFloorId="floor-01"
        onHoverFloor={noop}
        onSelectFloor={noop}
      />,
    );
    expect(html).toContain('viewBox="0 0 1600 900"');
    expect(html).toContain('role="group"');
    expect(html).not.toContain('<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img"');
    expect(html).toContain('preserveAspectRatio="xMidYMid slice"');
    expect(html).toContain('data-testid="floor-hotspot-floor-01"');
    expect(html).toContain('data-testid="floor-hotspot-floor-07"');
    expect(html).toContain('1. Kat');
  });

  it('renders FloorPlateStage with calibrated unit polygons and status badges', () => {
    const html = renderToStaticMarkup(
      <FloorPlateStage
        manifest={manifest}
        floorId="floor-03"
        locale="tr"
        currency="TRY"
        areaUnit="sqm"
        hoveredUnitId="unit-0302"
        onHoverUnit={noop}
        onSelectUnit={noop}
      />,
    );
    expect(html).toContain('viewBox="95 115 1410 680"');
    expect(html).toContain('preserveAspectRatio="xMidYMid meet"');
    expect(html).toContain('data-testid="stage-zoom-controls"');
    expect(html).toContain('data-testid="unit-hotspot-unit-0301"');
    expect(html).toContain('data-testid="unit-hotspot-unit-0304"');
    expect(html).toContain('302 · 2+1');
  });

  it('renders ApartmentIsoStage with room hotspots for selected residence', () => {
    const html = renderToStaticMarkup(
      <ApartmentIsoStage
        manifest={manifest}
        unitId="unit-0302"
        locale="en"
        areaUnit="sqft"
        hoveredRoomId="living-bosphorus"
        onHoverRoom={noop}
        onSelectRoom={noop}
      />,
    );
    expect(html).toContain('viewBox="170 45 1260 800"');
    expect(html).toContain('data-testid="stage-zoom-controls"');
    expect(html).toContain('data-testid="room-hotspot-living-bosphorus"');
    expect(html).toContain('data-testid="room-hotspot-guest-study"');
    expect(html).toContain('sq ft');
  });

  it('renders DoubleBufferedRoomViewer with empty-shell fallback when Faz B style is pending and renders generated modern-luxury directly', () => {
    const pendingHtml = renderToStaticMarkup(
      <DoubleBufferedRoomViewer
        manifest={manifest}
        roomId="master-suite"
        style="japandi"
        furnished={true}
        locale="tr"
      />,
    );
    expect(pendingHtml).toContain('/assets/rooms/master-suite-empty-1920w.webp');
    expect(pendingHtml).not.toContain('master-suite-japandi-1920w.webp');
    expect(pendingHtml).toContain('data-testid="concept-pending-banner"');
    expect(pendingHtml).toContain('Boş Mimari Kabuk');

    const readyHtml = renderToStaticMarkup(
      <DoubleBufferedRoomViewer
        manifest={manifest}
        roomId="living-bosphorus"
        style="modern-luxury"
        furnished={true}
        locale="tr"
      />,
    );
    expect(readyHtml).toContain('/assets/rooms/living-bosphorus-modern-luxury-1920w.webp');
    expect(readyHtml).toContain('object-cover');
    expect(readyHtml).toContain('data-testid="room-fit-toggle-btn"');
    expect(readyHtml).not.toContain('data-testid="concept-pending-banner"');
  });

  it('renders TopEditorialBar, ContextInfoCard, RoomStyleToolbar, and MobileQuickStrip cleanly', () => {
    const state = {
      step: 'ROOM_VIEW' as const,
      floorId: 'floor-03',
      unitId: 'unit-0302',
      roomId: 'living-bosphorus',
      style: 'japandi' as const,
      furnished: true,
      jumpedDirectly: false,
    };

    const topBar = renderToStaticMarkup(
      <TopEditorialBar
        manifest={manifest}
        state={state}
        locale="tr"
        currency="USD"
        areaUnit="sqft"
        isInventoryOpen={false}
        inventoryTriggerRef={{ current: null }}
        onSetLocale={noop}
        onSetCurrency={noop}
        onSetAreaUnit={noop}
        onResetToTower={noop}
        onGoBack={noop}
        onSelectFloor={noop}
        onSelectUnit={noop}
        onOpenInventory={noop}
      />,
    );
    expect(topBar).toContain('data-testid="inventory-open-btn"');
    expect(topBar).toContain('data-testid="nav-back-btn"');
    expect(topBar).toContain('data-testid="utility-popover-trigger"');
    expect(topBar).toContain('302 (2+1)');

    const contextCard = renderToStaticMarkup(
      <ContextInfoCard
        manifest={manifest}
        state={state}
        locale="tr"
        currency="USD"
        areaUnit="sqft"
      />,
    );
    expect(contextCard).toContain('data-testid="context-info-card"');
    expect(contextCard).toContain('data-testid="room-unit-telemetry-toggle"');
    expect(contextCard).toContain('Boğaz Salonu');

    const toolbar = renderToStaticMarkup(
      <RoomStyleToolbar
        manifest={manifest}
        unitId="unit-0302"
        activeRoomId="living-bosphorus"
        activeStyle="japandi"
        furnished={true}
        locale="tr"
        onSelectRoom={noop}
        onSetRoomStyle={noop}
        onSetFurnished={noop}
      />,
    );
    expect(toolbar).toContain('data-testid="style-btn-japandi"');
    expect(toolbar).toContain('data-testid="empty-shell-toggle"');

    const mobileStrip = renderToStaticMarkup(
      <MobileQuickStrip
        manifest={manifest}
        state={{ step: 'TOWER', hoveredFloorId: 'floor-05' }}
        locale="tr"
        areaUnit="sqm"
        onHoverFloor={noop}
        onSelectFloor={noop}
        onHoverUnit={noop}
        onSelectUnit={noop}
        onHoverRoom={noop}
        onSelectRoom={noop}
      />,
    );
    expect(mobileStrip).toContain('data-testid="mobile-floor-floor-07"');
    expect(mobileStrip).toContain('data-testid="mobile-floor-floor-01"');
    expect(mobileStrip).toContain('min-h-11');
  });

  it('renders InventoryDrawer with role="dialog", aria-modal="true", and filtered unit cards', () => {
    const filteredUnits = filterAndSortUnits(manifest.units, manifest.floors, {
      ...DEFAULT_INVENTORY_FILTERS,
      typology: 'penthouse',
    });

    const html = renderToStaticMarkup(
      <InventoryDrawer
        isOpen={true}
        manifest={manifest}
        locale="tr"
        currency="TRY"
        areaUnit="sqm"
        inventory={{
          filters: { ...DEFAULT_INVENTORY_FILTERS, typology: 'penthouse' },
          filteredUnits,
          totalCount: manifest.units.length,
          setTypology: noop,
          setStatus: noop,
          setFloorId: noop,
          setAreaRange: noop,
          setSortBy: noop,
          resetFilters: noop,
        }}
        returnFocusRef={{ current: null }}
        onClose={noop}
        onDirectJumpToUnit={noop}
      />,
    );

    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('class="normal-case">(m²)</span>');
    expect(html).toContain('data-testid="inventory-unit-unit-0701"');
    expect(html).not.toContain('data-testid="inventory-unit-unit-0101"');
  });
});
