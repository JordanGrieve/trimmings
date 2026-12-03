import prisma from "../db.server";
import { reportError } from "../lib/monitoring.server";

/**
 * Health check for Railway (railway.json → healthcheckPath). 200 only when the
 * database answers, so a deploy that can't reach Postgres never takes traffic.
 * No auth, no shop data.
 */
export const loader = async () => {
  try {
    await prisma.$queryRaw`select 1`;
    return new Response("ok", {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    reportError(err, "health check: database unreachable");
    return new Response("database unreachable", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
};
