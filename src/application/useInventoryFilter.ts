import { useCallback, useMemo, useState } from 'react';
import type {
  FloorRecord,
  ProjectManifestV1,
  UnitRecord,
  UnitStatus,
  UnitTypology,
} from '../domain/schema/manifest.schema';

export type InventorySortOption = 'floor-asc' | 'price-asc' | 'price-desc' | 'area-desc';

export interface InventoryFilterCriteria {
  readonly typology: 'all' | UnitTypology;
  readonly status: 'all' | UnitStatus;
  readonly floorId: 'all' | string;
  readonly minAreaSqm: number | null;
  readonly maxAreaSqm: number | null;
  readonly sortBy: InventorySortOption;
}

export const DEFAULT_INVENTORY_FILTERS: InventoryFilterCriteria = {
  typology: 'all',
  status: 'all',
  floorId: 'all',
  minAreaSqm: null,
  maxAreaSqm: null,
  sortBy: 'floor-asc',
};

export function filterAndSortUnits(
  units: readonly UnitRecord[],
  floors: readonly FloorRecord[],
  criteria: InventoryFilterCriteria,
): UnitRecord[] {
  const floorNumberMap = new Map(floors.map((f) => [f.id, f.number]));

  const filtered = units.filter((unit) => {
    if (criteria.typology !== 'all' && unit.typology !== criteria.typology) {
      return false;
    }
    if (criteria.status !== 'all' && unit.status !== criteria.status) {
      return false;
    }
    if (criteria.floorId !== 'all' && unit.floorId !== criteria.floorId) {
      return false;
    }
    if (criteria.minAreaSqm !== null && unit.grossAreaSqm < criteria.minAreaSqm) {
      return false;
    }
    if (criteria.maxAreaSqm !== null && unit.grossAreaSqm > criteria.maxAreaSqm) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sortBy) {
      case 'price-asc':
        return a.priceTry - b.priceTry;
      case 'price-desc':
        return b.priceTry - a.priceTry;
      case 'area-desc':
        return b.grossAreaSqm - a.grossAreaSqm;
      case 'floor-asc': {
        const floorA = floorNumberMap.get(a.floorId) ?? 0;
        const floorB = floorNumberMap.get(b.floorId) ?? 0;
        if (floorA !== floorB) return floorA - floorB;
        return a.code.localeCompare(b.code, undefined, { numeric: true });
      }
    }
  });
}

export interface InventoryFilterApi {
  readonly filters: InventoryFilterCriteria;
  readonly filteredUnits: readonly UnitRecord[];
  readonly totalCount: number;
  readonly setTypology: (typology: InventoryFilterCriteria['typology']) => void;
  readonly setStatus: (status: InventoryFilterCriteria['status']) => void;
  readonly setFloorId: (floorId: InventoryFilterCriteria['floorId']) => void;
  readonly setAreaRange: (minAreaSqm: number | null, maxAreaSqm: number | null) => void;
  readonly setSortBy: (sortBy: InventorySortOption) => void;
  readonly resetFilters: () => void;
}

export function useInventoryFilter(manifest: ProjectManifestV1 | null): InventoryFilterApi {
  const [filters, setFilters] = useState<InventoryFilterCriteria>(DEFAULT_INVENTORY_FILTERS);

  const filteredUnits = useMemo(() => {
    if (!manifest) return [];
    return filterAndSortUnits(manifest.units, manifest.floors, filters);
  }, [manifest, filters]);

  const setTypology = useCallback((typology: InventoryFilterCriteria['typology']) => {
    setFilters((prev) => ({ ...prev, typology }));
  }, []);

  const setStatus = useCallback((status: InventoryFilterCriteria['status']) => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const setFloorId = useCallback((floorId: InventoryFilterCriteria['floorId']) => {
    setFilters((prev) => ({ ...prev, floorId }));
  }, []);

  const setAreaRange = useCallback(
    (minAreaSqm: number | null, maxAreaSqm: number | null) => {
      setFilters((prev) => ({ ...prev, minAreaSqm, maxAreaSqm }));
    },
    [],
  );

  const setSortBy = useCallback((sortBy: InventorySortOption) => {
    setFilters((prev) => ({ ...prev, sortBy }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_INVENTORY_FILTERS);
  }, []);

  return {
    filters,
    filteredUnits,
    totalCount: manifest?.units.length ?? 0,
    setTypology,
    setStatus,
    setFloorId,
    setAreaRange,
    setSortBy,
    resetFilters,
  };
}
