export type ProjectStatus =
  | "Draft"
  | "In Progress"
  | "Ready"
  | "In Production"
  | "Published"
  | "Presented";

/**
 * High-level lifecycle stage used to group the active board into
 * subsections. Independent of the detailed `status` badge so a project
 * can be placed manually regardless of its current status.
 */
export type Lifecycle = "Active / In Progress" | "Ongoing" | "Completed";

/**
 * Envision brand pillars (per brand book architecture).
 * https://brand-guidelines-nine.vercel.app
 */
export type Pillar =
  | "Employment"
  | "Outreach"
  | "Rehabilitation"
  | "Education"
  | "Research";

export interface Asset {
  label: string;
  description: string;
  url?: string;
  downloadUrl?: string;
  feedbackEnabled?: boolean;
  status?: string;
}

export interface ProjectAssets {
  sop: Asset;
  internalBrief: Asset;
  externalBrief: Asset;
  draftedHtml: Asset;
  publishedApplication: Asset;
}

export type AssetKey = keyof ProjectAssets;

export interface Project {
  id: string;
  projectName: string;
  description: string;
  owner: string;
  status: ProjectStatus;
  pillar?: Pillar;
  lastUpdated: string;
  assets: ProjectAssets;
  extras?: Asset[];
  assignee?: string | string[];
  statusNote?: string | string[];
  statusNoteVariant?: "amber" | "blue" | "purple" | "green";
  updateNote?: string;
  extraNote?: string;
  archived?: boolean;
  /**
   * Groups related projects into one collapsible folder card on the
   * active board. Projects sharing the same `folder` string render
   * together, in source order.
   */
  folder?: string;
  /**
   * Manually-assigned lifecycle subsection on the active board. When
   * omitted, the stage is derived from `status` (see `lifecycleOf`).
   */
  lifecycle?: Lifecycle;
}
