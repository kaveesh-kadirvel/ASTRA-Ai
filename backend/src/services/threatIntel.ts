import { quickAnswer, webSearch, ResearchResult } from "./youClient";

export interface ThreatIntel {
  cveId: string;
  checkedAt: string;
  news: { title: string; url: string; publishedAt: string | null; summary: string }[];
  fix: ResearchResult | null;
}

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_SUMMARY_CHARS = 220;

// These sites link straight to exploit code, which analysts don't need here.
const EXCLUDED_DOMAINS = ["sploitus.com", "vulners.com", "exploit-db.com"];
const PREFERRED_DOMAINS = [
  "nvd.nist.gov", "cisa.gov", "apache.org", "openssh.com", "oracle.com", "microsoft.com",
  "redhat.com", "ubuntu.com", "debian.org", "explore.alas.aws.amazon.com",
];

const cache = new Map<string, { expires: number; result: Promise<ThreatIntel> }>();

// Search also returns pages about similar CVE numbers, so require the exact ID.
function mentions(cveId: string, text: string): boolean {
  return new RegExp(`${cveId}(?!\\d)`, "i").test(text);
}

// First readable sentence about the vulnerability, or "" if the page has none
// (many results start with menus, scores and tables).
function summarize(highlights: string[]): string {
  const sentences = highlights
    .join("\n")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*`>#\\]/g, "")
    .split(/\n|(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim());
  const sentence = sentences.find(
    (s) => s.length > 60 && !s.includes("|") && !s.includes("CVSS:") && /exploit|attack|vulnerab|flaw/i.test(s)
  );
  if (!sentence) return "";
  if (sentence.length <= MAX_SUMMARY_CHARS) return sentence;
  return sentence.slice(0, sentence.lastIndexOf(" ", MAX_SUMMARY_CHARS)) + "…";
}

async function lookup(cveId: string): Promise<ThreatIntel> {
  const [results, fix] = await Promise.all([
    webSearch(`"${cveId}" exploited in the wild`, { freshness: "year", exclude_domains: EXCLUDED_DOMAINS }),
    quickAnswer(
      `How do I fix ${cveId}? Name the affected product, the fixed version and any workaround, in under 80 words.`,
      { exclude_domains: EXCLUDED_DOMAINS, boost_domains: PREFERRED_DOMAINS }
    ),
  ]);

  return {
    cveId,
    checkedAt: new Date().toISOString(),
    news: results
      .filter((r) => mentions(cveId, `${r.title} ${r.url}`))
      .slice(0, 3)
      .map((r) => ({ title: r.title, url: r.url, publishedAt: r.publishedAt, summary: summarize(r.highlights) })),
    // For an unknown CVE the API can answer about a similar number, so only show
    // advice whose cited sources mention this exact CVE.
    fix: fix.answer && mentions(cveId, fix.evidence) ? { answer: fix.answer, sources: fix.sources } : null,
  };
}

export function getThreatIntel(cveId: string): Promise<ThreatIntel> {
  const cached = cache.get(cveId);
  if (cached && cached.expires > Date.now()) return cached.result;

  const result = lookup(cveId);
  cache.set(cveId, { expires: Date.now() + CACHE_TTL_MS, result });
  result.catch(() => cache.delete(cveId)); // let failed lookups be retried
  return result;
}
