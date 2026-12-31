import { loadReleases } from "../../functions/_lib/changelog.js";

export const releases = await loadReleases(100, process.env.GITHUB_TOKEN).catch(() => []);
