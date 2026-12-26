<script lang="ts">
    import { onMount } from 'svelte';

    let {
        minPercent = 2,
        class: className = ''
    }: { minPercent?: number; class?: string } = $props();

    const COLORS: Record<string, string> = {
        'C#': '#178600', TypeScript: '#3178c6', JavaScript: '#f1e05a', Rust: '#dea584',
        Svelte: '#ff3e00', HTML: '#e34c26', CSS: '#563d7c', Python: '#3572A5',
        'C++': '#f34b7d', C: '#9ca3af', Java: '#b07219', Shell: '#89e051',
        Lua: '#5b6cff', Go: '#00ADD8', Kotlin: '#A97BFF', GDScript: '#355570'
    };
    const FALLBACK = ['#f472b6', '#a78bfa', '#34d399', '#fbbf24', '#60a5fa', '#fb7185'];

    type Lang = { name: string; percent: number; color: string };

    let langs = $state<Lang[]>([]);
    let status = $state<'loading' | 'ready' | 'error'>('loading');

    //const CACHE_KEY = `lang-bar:${username}`;
    //const TTL = 6 * 60 * 60 * 1000; // 6 hours, protects the API rate limit

    onMount(async () => {
        /*try {
            const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
            if (cached && Date.now() - cached.t < TTL) {
                langs = cached.data;
                status = 'ready';
                return;
            }
        } catch {}*/

        try {
            const res = await fetch('/api/languages');
            if (!res.ok) throw new Error(String(res.status));
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            const totals: Record<string, number> = await res.json();

            const sum = Object.values(totals).reduce((a, b) => a + b, 0);
            if (!sum) throw new Error('no data');

            let list = Object.entries(totals)
                .map(([name, bytes]) => ({ name, percent: (bytes / sum) * 100 }))
                .sort((a, b) => b.percent - a.percent);

            const big = list.filter((l) => l.percent >= minPercent);
            const otherPct = list.filter((l) => l.percent < minPercent).reduce((a, l) => a + l.percent, 0);
            if (otherPct > 0) big.push({ name: 'Other', percent: otherPct });

            langs = big.map((l, i) => ({
                ...l,
                color: l.name === 'Other' ? '#6b7280' : (COLORS[l.name] ?? FALLBACK[i % FALLBACK.length])
            }));
            status = 'ready';
            //localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data: langs }));
        } catch {
            status = 'error';
        }
    });
</script>

{#if status === 'ready'}
    <div class={className}>
        <div
                class="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-neutral-800"
                role="img"
                aria-label={langs.map((l) => `${l.name} ${l.percent.toFixed(1)}%`).join(', ')}
        >
            {#each langs as l}
                <div style="flex: {l.percent} 1 0; background-color: {l.color}" title="{l.name} {l.percent.toFixed(1)}%"></div>
            {/each}
        </div>

        <ul class="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-neutral-300">
            {#each langs as l}
                <li class="flex items-center gap-1.5">
                    <span class="h-2.5 w-2.5 rounded-full" style="background-color: {l.color}"></span>
                    {l.name}
                    <span class="text-neutral-500">{l.percent.toFixed(1)}%</span>
                </li>
            {/each}
        </ul>
    </div>
{:else if status === 'loading'}
    <div class="h-3 w-full animate-pulse rounded-full bg-neutral-800 {className}"></div>
{/if}