import { config } from "../core/config";

const RESEARCH_URL = "https://api.you.com/v1/research";
const SEARCH_URL = "https://ydc-index.io/v1/search";
const ANSWER_URL = "https://api.you.com/v1/answer";
const MAX_INPUT_CHARS = 40000; // documented limit for `input`
const TIMEOUT_MS: Record<string, number> = { lite: 45000, standard: 90000, deep: 180000 };

export interface WebSource {
  title: string;
  url: string;
}

export interface ResearchResult {
  answer: string;
  sources: WebSource[];
}

export interface SearchResult {
  title: string;
  url: string;
  publishedAt: string | null;
  highlights: string[];
}

async function post(url: string, body: object, timeoutMs: number): Promise<any> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "X-API-Key": config.youApiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`You.com API error: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

// You.com Web Search API with query-relevant highlights.
export async function webSearch(query: string, options: object = {}): Promise<SearchResult[]> {
  const data = await post(
    SEARCH_URL,
    { query, count: 8, extraction: { extraction_mode: "highlights" }, ...options },
    15000
  );
  return (data.results?.web ?? []).map((r: any) => ({
    title: r.title || r.url,
    url: r.url,
    publishedAt: r.page_age ?? null,
    highlights: r.contents?.highlights ?? r.snippets ?? [],
  }));
}

// "[[1, 2]]" -> "[1, 2]"
function plainCitations(text: string): string {
  return text.replace(/\[\[(\d+(?:\s*,\s*\d+)*)\]\]/g, "[$1]");
}

// You.com Answer API: a fast, cited answer to one question (max 400 characters).
export async function quickAnswer(
  query: string,
  options: object = {}
): Promise<ResearchResult & { evidence: string }> {
  const data = await post(ANSWER_URL, { query, ...options }, 20000);
  const titles = new Map((data.results?.web ?? []).map((r: any) => [r.url, r.title]));
  return {
    answer: plainCitations(data.answer ?? ""),
    sources: (data.citations ?? []).map((c: any) => ({
      title: (titles.get(c.source) as string) || c.source,
      url: c.source,
    })),
    // Raw cited text, so callers can check that the sources are on topic
    evidence: JSON.stringify(data.citations ?? []),
  };
}

// You.com Research API: searches the live web and returns a cited Markdown answer.
// Citation numbers in `answer` refer to positions in `sources`, so the list is
// returned in its original order.
export async function research(input: string): Promise<ResearchResult> {
  const data = await post(
    RESEARCH_URL,
    { input: input.slice(0, MAX_INPUT_CHARS), research_effort: config.youResearchEffort },
    TIMEOUT_MS[config.youResearchEffort]
  );
  const content = data.output?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("You.com API returned no answer");
  }

  return {
    answer: plainCitations(content),
    sources: (data.output.sources ?? []).map((s: any) => ({ title: s.title || s.url, url: s.url })),
  };
}
