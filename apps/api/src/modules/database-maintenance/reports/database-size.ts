import type { D1Database } from "@cloudflare/workers-types";
import type { DatabaseSizeReport } from "../types.js";

export async function getDatabaseSizeReport(
  database: D1Database,
): Promise<DatabaseSizeReport> {
  const pageInfo = await database
    .prepare("PRAGMA page_count")
    .first<{ page_count: number }>();

  const sizeInfo = await database
    .prepare("PRAGMA page_size")
    .first<{ page_size: number }>();

  const tableInfo = await database
    .prepare(
      `
      SELECT COUNT(*) AS table_count
      FROM sqlite_master
      WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
      `,
    )
    .first<{ table_count: number }>();

  const pageCount = Number(pageInfo?.page_count ?? 0);
  const pageSizeBytes = Number(sizeInfo?.page_size ?? 0);
  const totalSizeBytes = pageCount * pageSizeBytes;

  return {
    pageCount,
    pageSizeBytes,
    totalSizeBytes,
    totalSizeMB: Number((totalSizeBytes / (1024 * 1024)).toFixed(2)),
    tableCount: Number(tableInfo?.table_count ?? 0),
    generatedAt: new Date().toISOString(),
  };
}
