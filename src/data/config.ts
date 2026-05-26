/**
 * App-wide configuration.
 *
 * Update `feedbackEmail` to change the recipient for all
 * "Give Feedback" mailto links across the dashboard.
 */
export const appConfig = {
  /** Recipient address for drafted-HTML feedback emails. */
  feedbackEmail: "Laura.restum@envisionus.com",

  /** Dashboard display title. */
  title: "Sales Asset Hub",

  /** Short supporting description shown below the title. */
  description:
    "Find presentation materials, briefs, and working assets for every project, all in one place.",

  /** Current operator. Drives the "My Projects" saved view. */
  currentUser: "Dedra",
} as const;
