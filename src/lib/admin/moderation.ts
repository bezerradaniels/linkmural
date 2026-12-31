export type ReportedLink = {
  id: string;
  title: string;
  url: string;
  flagged: boolean;
};

export type ReportedPage = {
  id: string;
  slug: string;
  business_name: string;
  blocked: boolean;
  owner_id: string;
  owner_suspended: boolean;
  links: ReportedLink[];
};

export type Report = {
  id: string;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
  page: ReportedPage;
};

export type ReportGroup = { page: ReportedPage; reports: Report[] };

/** One decision per page: every report of the same page goes together. */
export function groupReports(reports: Report[]): ReportGroup[] {
  const groups = new Map<string, ReportGroup>();
  for (const report of reports) {
    const group = groups.get(report.page.id);
    if (group) group.reports.push(report);
    else groups.set(report.page.id, { page: report.page, reports: [report] });
  }
  return [...groups.values()];
}

/** Whether visitors can open the page now, apart from any report. */
export function pageState(page: ReportedPage): {
  label: string;
  dot: "positive" | "negative";
} {
  if (page.owner_suspended) return { label: "Conta suspensa", dot: "negative" };
  if (page.blocked) return { label: "Página bloqueada", dot: "negative" };
  return { label: "Página liberada", dot: "positive" };
}
