import { FastifyInstance } from "fastify";
import { db } from "../core/db";
import { authenticate } from "../core/auth";
import { getThreatIntel } from "../services/threatIntel";

export default async function threatIntelRoutes(app: FastifyInstance) {
  app.get<{ Params: { cveId: string } }>(
    "/threat-intel/:cveId",
    { preHandler: authenticate },
    async (req, reply) => {
      const cveId = req.params.cveId.toUpperCase();
      if (!/^CVE-\d{4}-\d{4,7}$/.test(cveId)) {
        return reply.code(400).send({ error: "Invalid CVE ID" });
      }

      // Lookups cost API credits, so only allow CVEs that are in our findings.
      const { data, error } = await db.from("findings").select("id").eq("cve_id", cveId).limit(1);
      if (error) return reply.code(500).send({ error: error.message });
      if (!data?.length) return reply.code(404).send({ error: "No finding has this CVE" });

      try {
        return await getThreatIntel(cveId);
      } catch (err: any) {
        req.log.error(err);
        return reply.code(502).send({ error: "Live threat lookup failed. Try again." });
      }
    }
  );
}
