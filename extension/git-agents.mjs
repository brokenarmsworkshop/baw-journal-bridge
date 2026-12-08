import {conversationUrl, findRoute, identifyRoute, registerRoute} from "./routing.mjs";

export const githubOrigin = "https://api.github.com/*";
const mandatesPath = "agents/MANDATS.md";

export function mandatesUrl(profile) {
  const branch = profile.branch.split("/").map(encodeURIComponent).join("/");
  return `https://github.com/${profile.repo}/edit/${branch}/${mandatesPath}`;
}

export async function readGitAgents(profile, request = fetch, token = "") {
  const url = new URL(`https://api.github.com/repos/${profile.repo}/contents/${mandatesPath}`);
  url.searchParams.set("ref", profile.branch);
  const response = await request(url, {
    headers: {Accept: "application/vnd.github.raw+json", ...(token?{Authorization:"Bearer "+token}:{})},
    credentials: "omit",
    redirect: "error",
    cache: "no-store"
  });
  if (!response.ok) throw new Error("Mandats Git inaccessibles. Vérifie les droits, le dépôt, la branche et agents/MANDATS.md.");
  const agents = [];
  const seen = new Set();
  for (const line of (await response.text()).split(/\r?\n/)) {
    const match = line.match(/^[-*]\s+(A\d{2}|\d{2}|PILOTE)\s*:\s+(.+?)\s*$/);
    if (!match) continue;
    const [, role, label] = match;
    if (seen.has(role)) throw new Error("Rôle en double dans les mandats Git : " + role);
    seen.add(role);
    agents.push({role, label});
  }
  if (!agents.length) throw new Error("Aucun rôle déclaré dans agents/MANDATS.md.");
  return agents;
}

export function linkNewConversation(routes, draft, rawUrl) {
  const url = conversationUrl(rawUrl);
  if (!url || findRoute(routes, draft.project, draft.role) || identifyRoute(routes, url)) return routes;
  return registerRoute(routes, draft.project, draft.role, url);
}

// Runs in the prepared tab. Only a boolean leaves the page.
export function hasOpeningMessage(url, message) {
  if (location.origin + location.pathname.replace(/\/$/, "") !== url) return false;
  const selectors = '[data-message-author-role="user"],[data-author-role="user"],[data-turn="user"],[class~="group/user-message"]';
  return Array.from(document.querySelectorAll(selectors)).some(node => node.innerText?.trim() === message);
}

export function projectHomeUrl(raw) {
  try {
    const url = new URL(raw);
    const path = url.pathname.replace(/\/$/, "");
    if (url.origin === "https://chatgpt.com" && !url.username && !url.password &&
        /^\/g\/g-p-[a-zA-Z0-9_-]+\/project$/.test(path)) return url.origin + path;
  } catch { /* An empty or unavailable tab has no project. */ }
  return null;
}
