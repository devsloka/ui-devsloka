import { GitHubStarsLink } from "@/components/root/github-stars-link";
import { getStarCount } from "@/lib/github";

export async function GitHubStars() {
  return <GitHubStarsLink initialStars={await getStarCount()} />;
}
