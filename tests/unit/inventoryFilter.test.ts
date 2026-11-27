import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INVENTORY_FILTERS,
  filterAndSortUnits,
} from '@/application/useInventoryFilter';
import { ProjectManifestV1Schema, type ProjectManifestV1 } from '@/domain/schema/manifest.schema';

const manifestRaw = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'public/data/vespera-bosphorus.v1.json'), 'utf8'),
) as unknown;
const manifest: ProjectManifestV1 = ProjectManifestV1Schema.parse(manifestRaw);

describe('useInventoryFilter (filterAndSortUnits)', () => {
  it('returns all units sorted by floor ascending with default filters', () => {
    const results = filterAndSortUnits(manifest.units, manifest.floors, DEFAULT_INVENTORY_FILTERS);
    expect(results).toHaveLength(manifest.units.length);
    expect(results[0]?.code).toBe('101');
    expect(results[results.length - 1]?.code).toBe('702');
  });

  it('filters by typology (1+1, 2+1, 3+1, penthouse)', () => {
    const penthouses = filterAndSortUnits(manifest.units, manifest.floors, {
      ...DEFAULT_INVENTORY_FILTERS,
      typology: 'penthouse',
    });
    expect(penthouses.length).toBeGreaterThan(0);
    expect(penthouses.every((u) => u.typology === 'penthouse')).toBe(true);
  });

  it('filters by status (available / reserved / sold)', () => {
    const available = filterAndSortUnits(manifest.units, manifest.floors, {
      ...DEFAULT_INVENTORY_FILTERS,
      status: 'available',
    });
    expect(available.length).toBeGreaterThan(0);
    expect(available.every((u) => u.status === 'available')).toBe(true);
  });

  it('filters by floorId and grossAreaSqm range', () => {
    const filtered = filterAndSortUnits(manifest.units, manifest.floors, {
      ...DEFAULT_INVENTORY_FILTERS,
      floorId: 'floor-03',
      minAreaSqm: 150,
      maxAreaSqm: 200,
    });
    expect(filtered.map((u) => u.code)).toEqual(['302', '303']);
  });

  it('sorts by price ascending, price descending, and area descending', () => {
    const byPriceAsc = filterAndSortUnits(manifest.units, manifest.floors, {
      ...DEFAULT_INVENTORY_FILTERS,
      sortBy: 'price-asc',
    });
    for (let i = 1; i < byPriceAsc.length; i += 1) {
      expect(byPriceAsc[i]!.priceTry).toBeGreaterThanOrEqual(byPriceAsc[i - 1]!.priceTry);
    }

    const byPriceDesc = filterAndSortUnits(manifest.units, manifest.floors, {
      ...DEFAULT_INVENTORY_FILTERS,
      sortBy: 'price-desc',
    });
    expect(byPriceDesc[0]!.priceTry).toBeGreaterThanOrEqual(byPriceDesc[byPriceDesc.length - 1]!.priceTry);

    const byAreaDesc = filterAndSortUnits(manifest.units, manifest.floors, {
      ...DEFAULT_INVENTORY_FILTERS,
      sortBy: 'area-desc',
    });
    expect(byAreaDesc[0]!.grossAreaSqm).toBeGreaterThanOrEqual(byAreaDesc[byAreaDesc.length - 1]!.grossAreaSqm);
  });

  it('returns an empty list when criteria match no units', () => {
    const empty = filterAndSortUnits(manifest.units, manifest.floors, {
      ...DEFAULT_INVENTORY_FILTERS,
      typology: '1+1',
      minAreaSqm: 500,
    });
    expect(empty).toEqual([]);
  });
});
