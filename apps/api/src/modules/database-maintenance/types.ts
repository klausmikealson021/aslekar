import type { D1Database } from "@cloudflare/workers-types";

export type MaintenanceContext = {
  database: D1Database;
};

export type DatabaseSizeReport = {
  pageCount: number;
  pageSizeBytes: number;
  totalSizeBytes: number;
  totalSizeMB: number;
  tableCount: number;
  generatedAt: string;
};
