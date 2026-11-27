import type { ProjectManifestV1 } from '../schema/manifest.schema';

export interface IProjectRepository {
  getManifest(slug: string, signal?: AbortSignal): Promise<ProjectManifestV1>;
}
