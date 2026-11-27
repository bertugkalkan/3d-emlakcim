import type { IProjectRepository } from '../../domain/ports/projectRepository';
import {
  ProjectManifestV1Schema,
  type ProjectManifestV1,
} from '../../domain/schema/manifest.schema';

/**
 * Phase 2 REST API adapter targeting the FastAPI backend (`GET /api/v1/projects/{slug}/manifest`).
 * Swappable behind IProjectRepository with zero UI layer changes.
 */
export class RestApiProjectRepository implements IProjectRepository {
  private readonly apiBaseUrl: string;

  constructor(apiBaseUrl: string) {
    this.apiBaseUrl = apiBaseUrl.replace(/\/+$/, '');
  }

  async getManifest(slug: string, signal?: AbortSignal): Promise<ProjectManifestV1> {
    const safeSlug = encodeURIComponent(slug);
    const response = await fetch(`${this.apiBaseUrl}/api/v1/projects/${safeSlug}/manifest`, {
      signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch REST manifest "${slug}" (HTTP ${response.status} ${response.statusText})`,
      );
    }

    const rawJson: unknown = await response.json();
    return ProjectManifestV1Schema.parse(rawJson);
  }
}
