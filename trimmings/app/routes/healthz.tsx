import prisma from "../db.server";

/**
 * Health check for Railway (railway.json → healthcheckPath). 200 only when the
 * database answers, so a deploy that can't reach Postgres never takes traffic.
 * No auth, no shop data.
 */
export const loader = async () => {
  try {
    await prisma.$queryRaw`select 1`;
    return new Response("ok", { status: 200, headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[trimmings] health check: database unreachable", err);
    return new Response("database unreachable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
};
