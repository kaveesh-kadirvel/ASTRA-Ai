import { config } from "../core/config";

const RESEARCH_URL = "https://api.you.com/v1/research";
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

// You.com Research API: searches the live web and returns a cited Markdown answer.
// Citation numbers in `answer` refer to positions in `sources`, so the list is
// returned in its original order.
export async function research(input: string): Promise<ResearchResult> {
  const res = await fetch(RESEARCH_URL, {
    method: "POST",
    headers: {
      "X-API-Key": config.youApiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      input: input.slice(0, MAX_INPUT_CHARS),
      research_effort: config.youResearchEffort,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS[config.youResearchEffort]),
  });

  if (!res.ok) {
    throw new Error(`You.com API error: ${res.status} ${await res.text()}`);
  }

  const data: any = await res.json();
  const content = data.output?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("You.com API returned no answer");
  }

  return {
    // "[[1, 2]]" -> "[1, 2]"
    answer: content.replace(/\[\[(\d+(?:\s*,\s*\d+)*)\]\]/g, "[$1]"),
    sources: (data.output.sources ?? []).map((s: any) => ({ title: s.title || s.url, url: s.url })),
  };
}
