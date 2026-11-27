// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_INVENTORY_FILTERS,
  filterAndSortUnits,
} from '@/application/useInventoryFilter';
import { ProjectManifestV1Schema, type ProjectManifestV1 } from '@/domain/schema/manifest.schema';
import { ContextInfoCard } from '@/presentation/chrome/ContextInfoCard';
import { InventoryDrawer } from '@/presentation/chrome/InventoryDrawer';
import { ProjectDossierModal } from '@/presentation/chrome/ProjectDossierModal';
import { RoomStyleToolbar } from '@/presentation/chrome/RoomStyleToolbar';
import { TopEditorialBar } from '@/presentation/chrome/TopEditorialBar';
import { TowerEditorialPlaque } from '@/presentation/chrome/TowerEditorialPlaque';
import { TowerFloorSelectorCard } from '@/presentation/chrome/TowerFloorSelectorCard';

const manifestRaw = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'public/data/vespera-bosphorus.v1.json'), 'utf8'),
) as unknown;
const manifest: ProjectManifestV1 = ProjectManifestV1Schema.parse(manifestRaw);

const noop = () => {};

afterEach(() => {
  cleanup();
});

describe('V3 Quiet Luxury Chrome Components (D3=A, D4=A, D5=A)', () => {
  describe('TowerFloorSelectorCard (D4=A)', () => {
    it('renders dynamic floor range, active floor summary, slider sync, CTA, and declutter', () => {
      const onActiveFloorChange = vi.fn();
      const onEnterFloor = vi.fn();

      const { rerender } = render(
        <TowerFloorSelectorCard
          manifest={manifest}
          activeFloorId="floor-07"
          locale="tr"
          currency="TRY"
          areaUnit="sqm"
          onActiveFloorChange={onActiveFloorChange}
          onEnterFloor={onEnterFloor}
        />,
      );

      const card = screen.getByTestId('tower-floor-selector-card');
      expect(card.textContent).toContain('Kat 7');
      expect(card.textContent).toContain('Kat 1');

      const slider = screen.getByTestId('tower-floor-slider') as HTMLInputElement;
      expect(slider.min).toBe('0');
      expect(slider.max).toBe(String(manifest.floors.length - 1));
      expect(slider.value).toBe('6');

      fireEvent.change(slider, { target: { value: '2' } });
      expect(onActiveFloorChange).toHaveBeenCalledWith('floor-03');

      fireEvent.click(screen.getByTestId('tower-floor-enter-btn'));
      expect(onEnterFloor).toHaveBeenCalledWith('floor-07');

      rerender(
        <TowerFloorSelectorCard
          manifest={manifest}
          activeFloorId="floor-07"
          locale="en"
          currency="USD"
          areaUnit="sqft"
          isTransitioning={true}
          onActiveFloorChange={onActiveFloorChange}
          onEnterFloor={onEnterFloor}
        />,
      );
      expect(screen.getByTestId('tower-floor-selector-card').className).toContain('opacity-0');
      expect(screen.getByTestId('tower-floor-selector-card').className).toContain(
        'pointer-events-none',
      );
      expect(screen.getByTestId('tower-floor-selector-card').textContent).toContain('Level 7');
    });
  });

  describe('TopEditorialBar (D3=A)', () => {
    it('collapses 7 utility controls into smoked-glass popover with Escape/outside close and contextual back labels', () => {
      const onSetLocale = vi.fn();
      const onSetCurrency = vi.fn();
      const onSetAreaUnit = vi.fn();
      const onGoBack = vi.fn();
      const onOpenInventory = vi.fn();

      render(
        <TopEditorialBar
          manifest={manifest}
          state={{
            step: 'ROOM_VIEW',
            floorId: 'floor-03',
            unitId: 'unit-0302',
            roomId: 'living-bosphorus',
            style: 'modern-luxury',
            furnished: true,
            jumpedDirectly: false,
          }}
          locale="tr"
          currency="TRY"
          areaUnit="sqm"
          isInventoryOpen={false}
          inventoryTriggerRef={{ current: null }}
          onSetLocale={onSetLocale}
          onSetCurrency={onSetCurrency}
          onSetAreaUnit={onSetAreaUnit}
          onResetToTower={noop}
          onGoBack={onGoBack}
          onSelectFloor={noop}
          onSelectUnit={noop}
          onOpenInventory={onOpenInventory}
        />,
      );

      // Contextual back label for ROOM_VIEW
      const backBtn = screen.getByTestId('nav-back-btn');
      expect(backBtn.textContent).toContain('Daire Planına Dön');
      fireEvent.click(backBtn);
      expect(onGoBack).toHaveBeenCalledTimes(1);

      // Inventory open trigger
      const invBtn = screen.getByTestId('inventory-open-btn');
      fireEvent.click(invBtn);
      expect(onOpenInventory).toHaveBeenCalledTimes(1);

      // Popover collapsed by default
      const trigger = screen.getByTestId('utility-popover-trigger');
      expect(trigger.textContent).toContain('TR · ₺ · m²');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(screen.queryByTestId('lang-btn-en')).toBeNull();

      // Open popover and verify all 7 utility buttons exist
      fireEvent.click(trigger);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      fireEvent.click(screen.getByTestId('lang-btn-en'));
      expect(onSetLocale).toHaveBeenCalledWith('en');
      fireEvent.click(screen.getByTestId('currency-btn-USD'));
      expect(onSetCurrency).toHaveBeenCalledWith('USD');
      fireEvent.click(screen.getByTestId('area-btn-sqft'));
      expect(onSetAreaUnit).toHaveBeenCalledWith('sqft');
      expect(screen.getByTestId('lang-btn-tr')).toBeTruthy();
      expect(screen.getByTestId('currency-btn-TRY')).toBeTruthy();
      expect(screen.getByTestId('currency-btn-EUR')).toBeTruthy();
      expect(screen.getByTestId('area-btn-sqm')).toBeTruthy();

      // Escape closes popover
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });
  });

  describe('ContextInfoCard (D4=A & D5=A)', () => {
    it('returns null on TOWER stage', () => {
      const { container } = render(
        <ContextInfoCard
          manifest={manifest}
          state={{ step: 'TOWER', hoveredFloorId: 'floor-05' }}
          locale="tr"
          currency="TRY"
          areaUnit="sqm"
        />,
      );
      expect(container.innerHTML).toBe('');
    });

    it('renders collapsible architectural card on APARTMENT_3D', () => {
      render(
        <ContextInfoCard
          manifest={manifest}
          state={{
            step: 'APARTMENT_3D',
            floorId: 'floor-03',
            unitId: 'unit-0302',
            hoveredRoomId: null,
            jumpedDirectly: false,
          }}
          locale="tr"
          currency="USD"
          areaUnit="sqft"
        />,
      );

      expect(screen.getByTestId('context-info-card')).toBeTruthy();
      expect(screen.getByTestId('context-unit-price')).toBeTruthy();
      const toggle = screen.getByTestId('context-card-toggle');
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      fireEvent.click(toggle);
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(screen.queryByTestId('context-unit-price')).toBeNull();
    });

    it('renders frameless editorial room subtitle and toggleable residence specs on ROOM_VIEW', () => {
      render(
        <ContextInfoCard
          manifest={manifest}
          state={{
            step: 'ROOM_VIEW',
            floorId: 'floor-03',
            unitId: 'unit-0302',
            roomId: 'living-bosphorus',
            style: 'modern-luxury',
            furnished: true,
            jumpedDirectly: false,
          }}
          locale="tr"
          currency="TRY"
          areaUnit="sqm"
        />,
      );

      expect(screen.getByTestId('context-info-card').textContent).toContain('Boğaz Salonu');
      expect(screen.queryByTestId('context-unit-price')).toBeNull();

      const telemetryToggle = screen.getByTestId('room-unit-telemetry-toggle');
      expect(telemetryToggle.getAttribute('aria-expanded')).toBe('false');

      fireEvent.click(telemetryToggle);
      expect(telemetryToggle.getAttribute('aria-expanded')).toBe('true');
      expect(screen.getByTestId('room-unit-telemetry-panel')).toBeTruthy();
      expect(screen.getByTestId('context-unit-price')).toBeTruthy();
    });
  });

  describe('RoomStyleToolbar (D5=A)', () => {
    it('renders floating glass style rail, empty-shell-toggle, pending style notice, and declutter', () => {
      const onSetRoomStyle = vi.fn();
      const onSetFurnished = vi.fn();

      const { rerender } = render(
        <RoomStyleToolbar
          manifest={manifest}
          unitId="unit-0302"
          activeRoomId="master-suite"
          activeStyle="japandi"
          furnished={true}
          locale="tr"
          onSetRoomStyle={onSetRoomStyle}
          onSetFurnished={onSetFurnished}
        />,
      );

      expect(screen.getByTestId('room-style-toolbar')).toBeTruthy();
      expect(screen.getByTestId('room-style-pending-label')).toBeTruthy();
      expect(screen.getByTestId('style-btn-modern-luxury')).toBeTruthy();
      expect(screen.getByTestId('style-btn-minimalist')).toBeTruthy();
      expect(screen.getByTestId('style-btn-japandi').getAttribute('aria-pressed')).toBe('true');

      fireEvent.click(screen.getByTestId('style-btn-minimalist'));
      expect(onSetRoomStyle).toHaveBeenCalledWith('minimalist');

      fireEvent.click(screen.getByTestId('empty-shell-toggle'));
      expect(onSetFurnished).toHaveBeenCalledWith(false);

      rerender(
        <RoomStyleToolbar
          manifest={manifest}
          unitId="unit-0302"
          activeRoomId="living-bosphorus"
          activeStyle="modern-luxury"
          furnished={false}
          locale="tr"
          isTransitioning={true}
          onSetRoomStyle={onSetRoomStyle}
          onSetFurnished={onSetFurnished}
        />,
      );
      expect(screen.getByTestId('empty-shell-toggle').getAttribute('aria-pressed')).toBe('true');
      expect(screen.queryByTestId('room-style-pending-label')).toBeNull();
      expect(screen.getByTestId('room-style-toolbar').className).toContain('opacity-0');
    });
  });

  describe('InventoryDrawer', () => {
    it('renders animated modal drawer, preserves filter/unit testids, and closes on Escape', () => {
      const onClose = vi.fn();
      const onDirectJumpToUnit = vi.fn();
      const filteredUnits = filterAndSortUnits(manifest.units, manifest.floors, {
        ...DEFAULT_INVENTORY_FILTERS,
        typology: 'penthouse',
      });

      render(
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
          onClose={onClose}
          onDirectJumpToUnit={onDirectJumpToUnit}
        />,
      );

      const drawer = screen.getByTestId('inventory-drawer');
      expect(drawer.getAttribute('role')).toBe('dialog');
      expect(drawer.getAttribute('aria-modal')).toBe('true');
      expect(screen.getByTestId('inventory-unit-unit-0701')).toBeTruthy();

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('V3-M5 Landing Navbar Tabs, TowerEditorialPlaque & ProjectDossierModal', () => {
    it('renders 4 functional architectural navbar tabs, location badge, live inventory count, and viewing CTA on TOWER', () => {
      const onResetToTower = vi.fn();
      const onEnterActiveFloor = vi.fn();
      const onOpenDossier = vi.fn();
      const availableCount = manifest.units.filter((u) => u.status === 'available').length;

      render(
        <TopEditorialBar
          manifest={manifest}
          state={{ step: 'TOWER', hoveredFloorId: null }}
          locale="tr"
          currency="TRY"
          areaUnit="sqm"
          isInventoryOpen={false}
          inventoryTriggerRef={{ current: null }}
          activeTowerFloorId="floor-07"
          onSetLocale={noop}
          onSetCurrency={noop}
          onSetAreaUnit={noop}
          onResetToTower={onResetToTower}
          onGoBack={noop}
          onSelectFloor={noop}
          onSelectUnit={noop}
          onOpenInventory={noop}
          onEnterActiveFloor={onEnterActiveFloor}
          onOpenDossier={onOpenDossier}
        />,
      );

      expect(screen.getByTestId('nav-location-badge').textContent).toContain("41°04'N");
      expect(screen.getByTestId('inventory-open-btn').textContent).toContain(
        String(availableCount),
      );

      fireEvent.click(screen.getByTestId('nav-link-tower'));
      expect(onResetToTower).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByTestId('nav-link-floors'));
      expect(onEnterActiveFloor).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByTestId('nav-link-architecture'));
      expect(onOpenDossier).toHaveBeenCalledWith('architecture');

      fireEvent.click(screen.getByTestId('nav-link-location'));
      expect(onOpenDossier).toHaveBeenCalledWith('location');

      fireEvent.click(screen.getByTestId('nav-viewing-btn'));
      expect(onOpenDossier).toHaveBeenCalledWith('viewing');
    });

    it('renders TowerEditorialPlaque with dynamic manifest metrics, actions, mobile strip, and declutter', () => {
      const onOpenInventory = vi.fn();
      const onOpenDossier = vi.fn();

      const { rerender } = render(
        <TowerEditorialPlaque
          manifest={manifest}
          locale="tr"
          onOpenInventory={onOpenInventory}
          onOpenDossier={onOpenDossier}
        />,
      );

      const plaque = screen.getByTestId('tower-editorial-plaque');
      expect(plaque.textContent).toContain(`${manifest.floors.length} Kat`);
      expect(plaque.textContent).toContain(`${manifest.units.length} Rezidans`);
      expect(plaque.textContent).toContain('2027 Q4 Teslim');
      expect(screen.getByTestId('tower-editorial-plaque-mobile')).toBeTruthy();

      fireEvent.click(screen.getByTestId('hero-explore-inventory-btn'));
      expect(onOpenInventory).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByTestId('hero-dossier-btn'));
      expect(onOpenDossier).toHaveBeenCalledWith('architecture');

      rerender(
        <TowerEditorialPlaque
          manifest={manifest}
          locale="en"
          isTransitioning={true}
          onOpenInventory={onOpenInventory}
          onOpenDossier={onOpenDossier}
        />,
      );
      expect(screen.getByTestId('tower-editorial-plaque').className).toContain('opacity-0');
      expect(screen.getByTestId('tower-editorial-plaque').className).toContain(
        'pointer-events-none',
      );
    });

    it('opens ProjectDossierModal, switches tabs, submits private viewing preview, and closes on Escape', () => {
      const onSelectTab = vi.fn();
      const onClose = vi.fn();

      const { rerender } = render(
        <ProjectDossierModal
          activeTab="architecture"
          manifest={manifest}
          locale="tr"
          onSelectTab={onSelectTab}
          onClose={onClose}
        />,
      );

      const modal = screen.getByTestId('project-dossier-modal');
      expect(modal.getAttribute('role')).toBe('dialog');
      expect(modal.getAttribute('aria-modal')).toBe('true');
      expect(screen.getByTestId('dossier-panel-architecture').textContent).toContain(
        'UHPC Roma Gümüş Traverteni',
      );

      fireEvent.click(screen.getByTestId('dossier-tab-location'));
      expect(onSelectTab).toHaveBeenCalledWith('location');

      rerender(
        <ProjectDossierModal
          activeTab="location"
          manifest={manifest}
          locale="tr"
          onSelectTab={onSelectTab}
          onClose={onClose}
        />,
      );
      expect(screen.getByTestId('dossier-panel-location').textContent).toContain('Bebek Parkı');

      rerender(
        <ProjectDossierModal
          activeTab="viewing"
          manifest={manifest}
          locale="tr"
          onSelectTab={onSelectTab}
          onClose={onClose}
        />,
      );
      fireEvent.change(screen.getByTestId('viewing-name-input'), {
        target: { value: 'Selin Demir' },
      });
      fireEvent.change(screen.getByTestId('viewing-contact-input'), {
        target: { value: 'selin@example.com' },
      });
      fireEvent.click(screen.getByTestId('viewing-typology-3+1'));
      fireEvent.click(screen.getByTestId('viewing-submit-btn'));
      expect(screen.getByTestId('viewing-confirmation').textContent).toContain('Selin Demir');

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
