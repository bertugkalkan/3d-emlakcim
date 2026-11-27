// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProjectManifestV1Schema, type ProjectManifestV1 } from '@/domain/schema/manifest.schema';
import { AmbientHeroVideo } from '@/presentation/stage/AmbientHeroVideo';
import { DoubleBufferedRoomViewer } from '@/presentation/stage/DoubleBufferedRoomViewer';
import { RoomPortalOverlay } from '@/presentation/stage/RoomPortalOverlay';
import { TowerStage } from '@/presentation/stage/TowerStage';

const manifestRaw = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'public/data/vespera-bosphorus.v1.json'), 'utf8'),
) as unknown;
const manifest: ProjectManifestV1 = ProjectManifestV1Schema.parse(manifestRaw);

afterEach(() => {
  cleanup();
});

describe('V3 Motion, Ambient Hero Video & Room Spatial Portals', () => {
  it('keeps <video> unmounted (0 bytes) when ambientVideo.enabled is false and renders elevation leader for activeFloorId', () => {
    const onSelectFloor = vi.fn();
    const onCentroid = vi.fn();
    const disabledVideoManifest: ProjectManifestV1 = {
      ...manifest,
      exteriorStage: {
        ...manifest.exteriorStage,
        ambientVideo: manifest.exteriorStage.ambientVideo
          ? { ...manifest.exteriorStage.ambientVideo, enabled: false }
          : undefined,
      },
    };

    render(
      <TowerStage
        manifest={disabledVideoManifest}
        locale="tr"
        hoveredFloorId={null}
        activeFloorId="floor-07"
        onHoverFloor={() => {}}
        onSelectFloor={onSelectFloor}
        onPolygonClickCentroid={onCentroid}
      />,
    );

    expect(screen.queryByTestId('ambient-hero-video')).toBeNull();
    expect(screen.queryByTestId('hero-video-toggle')).toBeNull();
    expect(screen.getByTestId('tower-elevation-leader').textContent).toContain('07');

    fireEvent.click(screen.getByTestId('floor-hotspot-floor-05'));
    expect(onCentroid).toHaveBeenCalledTimes(1);
    expect(onSelectFloor).toHaveBeenCalledWith('floor-05');
  });

  it('mounts <video> with WebM/MP4 sources and reveals WCAG 2.2.2 pause/play toggle when ambientVideo.enabled is true', () => {
    const onReady = vi.fn();
    const video = manifest.exteriorStage.ambientVideo;
    expect(video?.enabled).toBe(true);

    const { container } = render(
      <AmbientHeroVideo
        video={video}
        mediaRect={{ left: 0, top: 0, width: 1440, height: 810, scale: 0.9 }}
        posterDecoded={true}
        locale="tr"
        onVideoReadyChange={onReady}
      />,
    );

    const videoEl = screen.getByTestId('ambient-hero-video') as HTMLVideoElement;
    expect(videoEl).toBeTruthy();
    expect(videoEl.getAttribute('preload')).toBe('metadata');
    expect(videoEl.hasAttribute('loop')).toBe(true);

    const sources = Array.from(container.querySelectorAll('source')).map((s) => ({
      src: s.getAttribute('src'),
      type: s.getAttribute('type'),
    }));
    expect(sources).toEqual([
      { src: '/assets/tower/tower-hero-1080p.webm', type: 'video/webm' },
      { src: '/assets/tower/tower-hero-1080p.mp4', type: 'video/mp4' },
    ]);

    fireEvent.canPlay(videoEl);
    expect(onReady).toHaveBeenLastCalledWith(true);
    const toggleBtn = screen.getByTestId('hero-video-toggle');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
  });

  it('strictly filters RoomPortalOverlay to active unit roomIds (1+1 excludes guest-study, 2+1 includes it)', () => {
    const onNavigate = vi.fn();

    // unit-0101 is 1+1 -> ['living-bosphorus', 'kitchen-dining', 'master-suite'] (NO guest-study)
    const { rerender } = render(
      <RoomPortalOverlay
        manifest={manifest}
        unitId="unit-0101"
        roomId="living-bosphorus"
        style="modern-luxury"
        furnished={true}
        locale="tr"
        containerWidth={1440}
        containerHeight={900}
        mediaRect={{ left: 0, top: 0, width: 1440, height: 810, scale: 0.9 }}
        isTransitioning={false}
        onNavigateRoom={onNavigate}
      />,
    );

    const livingPortals = manifest.roomGalleries['living-bosphorus']!.portals;
    const guestPortal = livingPortals.find((p) => p.targetRoomId === 'guest-study');
    const kitchenPortal = livingPortals.find((p) => p.targetRoomId === 'kitchen-dining');
    expect(guestPortal).toBeDefined();
    expect(kitchenPortal).toBeDefined();

    expect(screen.queryByTestId(`room-portal-${guestPortal!.id}`)).toBeNull();
    const kitchenBtn = screen.getByTestId(`room-portal-${kitchenPortal!.id}`);
    expect(kitchenBtn).toBeTruthy();

    fireEvent.click(kitchenBtn);
    expect(onNavigate).toHaveBeenCalledWith(
      'kitchen-dining',
      kitchenPortal!.direction,
      expect.objectContaining({ x: expect.any(Number), y: expect.any(Number) }),
    );

    // unit-0302 is 2+1 -> includes guest-study
    rerender(
      <RoomPortalOverlay
        manifest={manifest}
        unitId="unit-0302"
        roomId="living-bosphorus"
        style="modern-luxury"
        furnished={true}
        locale="tr"
        containerWidth={1440}
        containerHeight={900}
        mediaRect={{ left: 0, top: 0, width: 1440, height: 810, scale: 0.9 }}
        isTransitioning={false}
        onNavigateRoom={onNavigate}
      />,
    );

    expect(screen.getByTestId(`room-portal-${guestPortal!.id}`)).toBeTruthy();
  });

  it('renders DoubleBufferedRoomViewer with spatial portals and offset fit toggle button', () => {
    const onNavigate = vi.fn();

    render(
      <DoubleBufferedRoomViewer
        manifest={manifest}
        unitId="unit-0302"
        roomId="living-bosphorus"
        style="modern-luxury"
        furnished={true}
        locale="tr"
        onNavigateRoom={onNavigate}
      />,
    );

    expect(screen.getByTestId('room-stage-image')).toBeTruthy();
    expect(screen.getByTestId('room-portal-overlay')).toBeTruthy();
    const fitBtn = screen.getByTestId('room-fit-toggle-btn');
    expect(fitBtn.className).toContain('top-16');
  });

  it('centers portal wrappers outside motion.div and clamps mobile (390px) pins within safe horizontal inset', () => {
    render(
      <RoomPortalOverlay
        manifest={manifest}
        unitId="unit-0302"
        roomId="living-bosphorus"
        style="modern-luxury"
        furnished={true}
        locale="tr"
        containerWidth={390}
        containerHeight={420}
        mediaRect={{ left: -178.3, top: 0, width: 746.7, height: 420, scale: 0.4667 }}
        isTransitioning={false}
        onNavigateRoom={() => {}}
      />,
    );

    const masterBtn = screen.getByTestId('room-portal-living-to-master');
    const positionWrapper = masterBtn.parentElement?.parentElement;
    expect(positionWrapper).toBeTruthy();
    expect(positionWrapper!.className).toContain('-translate-x-1/2');
    expect(positionWrapper!.className).toContain('-translate-y-1/2');
    expect(positionWrapper!.style.left).toBe('298px');

    const kitchenBtn = screen.getByTestId('room-portal-living-to-kitchen');
    const kitchenWrapper = kitchenBtn.parentElement?.parentElement;
    expect(kitchenWrapper!.style.left).toBe('92px');
  });
});
