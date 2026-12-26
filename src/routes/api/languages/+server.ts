import { json } from '@sveltejs/kit';
import { GITHUB_TOKEN } from '$app/env/private';

let cache: { t: number; data: Record<string, number> } | null = null;
const TTL = 6 * 60 * 60 * 1000;

export async function GET() {
    if (cache && Date.now() - cache.t < TTL) return json(cache.data);

    const headers = {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json'
    };

    const repos: { fork: boolean; languages_url: string }[] = [];
    for (let page = 1; ; page++) {
        const res = await fetch(
            `https://api.github.com/user/repos?per_page=100&page=${page}&affiliation=owner&visibility=all`,
            { headers }
        );
        if (!res.ok) return json({ error: 'github request failed' }, { status: 502 });
        const batch = await res.json();
        repos.push(...batch);
        if (batch.length < 100) break;
    }

    const results = await Promise.all(
        repos
            .filter((r) => !r.fork)
            .map((r) => fetch(r.languages_url, { headers }).then((x) => (x.ok ? x.json() : {})))
    );

    const totals: Record<string, number> = {};
    for (const langs of results)
        for (const [name, bytes] of Object.entries(langs as Record<string, number>))
            totals[name] = (totals[name] ?? 0) + bytes;

    cache = { t: Date.now(), data: totals };
    return json(totals);
}