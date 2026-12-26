import dotenv from "dotenv";
dotenv.config();

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing env var: ${key}`);
  return val;
}

const RESEARCH_EFFORTS = ["lite", "standard", "deep"];

function researchEffort(): string {
  const val = process.env.YDC_RESEARCH_EFFORT || "lite";
  if (!RESEARCH_EFFORTS.includes(val)) {
    throw new Error(`YDC_RESEARCH_EFFORT must be one of: ${RESEARCH_EFFORTS.join(", ")}`);
  }
  return val;
}

export const config = {
  supabaseUrl: required("SUPABASE_URL"),
  supabaseServiceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
  port: parseInt(process.env.PORT || "8000"),
  youApiKey: required("YDC_API_KEY"),
  youResearchEffort: researchEffort(),
};