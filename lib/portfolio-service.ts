import fs from "fs";
import path from "path";
import { PortfolioData, initialPortfolioData } from "@/data/portfolio";

const DEFAULT_DATA_FILE_PATH = path.join(
  process.cwd(),
  "data",
  "portfolio-store.json"
);

function mergePortfolioData(parsed: Partial<PortfolioData>): PortfolioData {
  return {
    ...initialPortfolioData,
    ...parsed,
    profile: { ...initialPortfolioData.profile, ...(parsed.profile || {}) },
    projects: parsed.projects || initialPortfolioData.projects,
    experience: parsed.experience || initialPortfolioData.experience,
    skills: parsed.skills || initialPortfolioData.skills,
    certifications: parsed.certifications || initialPortfolioData.certifications,
    channels: parsed.channels || initialPortfolioData.channels,
  };
}

export function getPortfolioData(
  filePath: string = DEFAULT_DATA_FILE_PATH
): PortfolioData {
  try {
    if (fs.existsSync(filePath)) {
      const rawData = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(rawData) as Partial<PortfolioData>;
      return mergePortfolioData(parsed);
    }
  } catch (error) {
    console.error("Error reading portfolio store, using initial data:", error);
  }

  return initialPortfolioData;
}

export function savePortfolioData(
  data: PortfolioData,
  filePath: string = DEFAULT_DATA_FILE_PATH
): boolean {
  try {
    const dataDir = path.dirname(filePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error saving portfolio store:", error);
    return false;
  }
}
