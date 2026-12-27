// What the garden of the profile README grows from (src/lib/garden.mjs), written to src/data/garden.json:
//
//   GITHUB_TOKEN=… node scripts/garden-data.mjs [out.json]
//
// - days: pull requests of juju35 merged each day of the last 53 weeks, and `merged`, all of them;
// - stars: the stars of all his public repositories, week after week. The workflows' token reads the totals of the day but
//   may be refused the date of each star: the dates are asked once (`dated`), and from then on each run adds the total of
//   the day to the history the site itself serves (garden/data.json), so nothing is committed.
//   The past is filled once, on a computer: GITHUB_TOKEN=$(gh auth token) node scripts/garden-data.mjs, then commit garden.json.
// deploy.yml runs it before each build; if it fails, the committed snapshot is used.
import { readFile, writeFile } from "node:fs/promises";

const OWNER = "juju35";
const OUT = process.argv[2] ?? "src/data/garden.json";
const SERVED = "https://juju35.github.io/homeassistant-projects/garden/data.json";
const DAY = 864e5;
const iso = (t) => new Date(t).toISOString().slice(0, 10);

// GitHub's passing failures (503, a cut connection): a few tries before giving up
async function query(q, variables = {}) {
  for (let i = 0; ; i++) {
    try {
      return await ask(q, variables);
    } catch (e) {
      if (i >= 3) throw e;
      await new Promise((r) => setTimeout(r, 2000 * 2 ** i));
    }
  }
}

async function ask(q, variables) {
  const res = await fetch(process.env.GITHUB_GRAPHQL_URL ?? "https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json", "User-Agent": "homeassistant-projects" },
    body: JSON.stringify({ query: q, variables }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.errors) throw new Error(`GitHub GraphQL ${res.status}: ${JSON.stringify(body.errors ?? body).slice(0, 300)}`);
  return body.data;
}

const today = Date.parse(`${iso(Date.now())}T00:00Z`);
const start = today - (new Date(today).getUTCDay() + 52 * 7) * DAY;

// Merged pull requests, fifty days a request
const search = (range) => `search(type: ISSUE, query: "author:${OWNER} is:pr is:merged is:public${range}") { issueCount }`;
const merged = (await query(`{ ${search("")} }`)).search.issueCount;
const days = {};
for (let from = start; from <= today; from += 50 * DAY) {
  const dates = Array.from({ length: 50 }, (_, i) => from + i * DAY).filter((t) => t <= today).map(iso);
  const data = await query(`{ ${dates.map((d, i) => `d${i}: ${search(` merged:${d}`)}`).join("\n")} }`);
  dates.forEach((d, i) => { if (data[`d${i}`].issueCount) days[d] = data[`d${i}`].issueCount; });
}

// The stars of the day, repository by repository
const repos = [];
for (let after = null, more = true; more; ) {
  const { repositories: r } = (await query(
    `query($after: String) { user(login: "${OWNER}") { repositories(first: 100, after: $after, ownerAffiliations: OWNER, privacy: PUBLIC) {
      pageInfo { hasNextPage endCursor } nodes { name stargazerCount } } } }`, { after })).user;
  repos.push(...r.nodes.filter((n) => n.stargazerCount));
  ({ hasNextPage: more, endCursor: after } = r.pageInfo);
}
const total = repos.reduce((n, r) => n + r.stargazerCount, 0);
if (!merged || !total) throw new Error("nothing found: the snapshot is kept");

// The history already served by the site, or the snapshot: when only one has the real dates, that one
const known = (d) => Array.isArray(d?.stars) && d.stars.every((x) => /^\d{4}-\d\d-\d\d$/.test(x.date) && Number.isInteger(x.total));
const served = await fetch(SERVED).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const snapshot = JSON.parse(await readFile("src/data/garden.json", "utf8"));
const past = known(served) && (served.dated || !snapshot.dated) ? served : snapshot;
let { stars, dated = false } = past;

// Once: the date of every star, when the token may read them
if (!dated) {
  try {
    const dates = [];
    for (const r of repos)
      for (let page = 1, more = true; more; page++) {
        const res = await fetch(`${process.env.GITHUB_API_URL ?? "https://api.github.com"}/repos/${OWNER}/${r.name}/stargazers?per_page=100&page=${page}`, {
          headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github.star+json", "User-Agent": "homeassistant-projects" },
        });
        if (!res.ok) throw new Error(`${r.name}: ${res.status} ${(await res.text()).slice(0, 120)}`);
        const list = await res.json();
        dates.push(...list.map((x) => x.starred_at.slice(0, 10)));
        more = list.length === 100;
      }
    stars = [];
    for (let t = start + 6 * DAY; t < today; t += 7 * DAY) stars.push({ date: iso(t), total: dates.filter((d) => d <= iso(t)).length });
    dated = true;
  } catch (e) {
    console.log(`no date of the stars (${e.message}): the history grows from the day's total`);
  }
}
stars = [...stars.filter((x) => x.total && x.date >= iso(start) && x.date < iso(today)), { date: iso(today), total }];

await writeFile(OUT, `${JSON.stringify({ generated: iso(today), merged, dated, stars, days }, null, 1)}\n`);
console.log(`${merged} merged pull requests, ${total} stars, history of ${stars.length} points: ${stars.map((x) => x.total).join(" ")}`);
