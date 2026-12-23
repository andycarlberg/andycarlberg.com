import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";

export const STATUS_LABELS: Record<
  CollectionEntry<"projects">["data"]["status"],
  string
> = {
  active: "Active",
  "external-oss": "Open Source",
  "in-progress": "In Progress",
  archived: "Archived",
};

let projectsPromise: Promise<CollectionEntry<"projects">[]> | null = null;

/**
 * Fetches all projects, filters out drafts in production, and sorts ascending by display order.
 * Caches the Promise to prevent race conditions during concurrent SSR calls.
 */
export function getSortedProjects(): Promise<CollectionEntry<"projects">[]> {
  if (projectsPromise) return projectsPromise;

  projectsPromise = getCollection("projects").then((projects) =>
    projects
      .filter((project) => !(import.meta.env.PROD && project.data.draft))
      .sort((a, b) => a.data.order - b.data.order),
  );

  return projectsPromise;
}
