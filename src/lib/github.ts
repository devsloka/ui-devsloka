import { SITE_REPOSITORY } from "@/config/seo/seo.config";

const REPO_API = SITE_REPOSITORY.replace("https://github.com/", "https://api.github.com/repos/");

/** Stars on the project's GitHub repository, or null when GitHub can't be reached. */
export async function getStarCount(): Promise<number | null> {
  try {
    const response = await fetch(REPO_API, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return null;
    const { stargazers_count } = (await response.json()) as { stargazers_count?: number };
    return typeof stargazers_count === "number" ? stargazers_count : null;
  } catch {
    return null;
  }
}
