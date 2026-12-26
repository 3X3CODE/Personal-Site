<script lang="ts">
    import { onMount } from 'svelte';

    interface Props {
        colors?: string[];
        minSize?: number;
        maxSize?: number;
        maxTriangles?: number;
        spawnIntervalMs?: number;
    }

    let {
        colors = ['#5aa363', '#de544e', '#d09438', '#767e8b'],
        minSize = 16,
        maxSize = 64,
        maxTriangles = 28,
        spawnIntervalMs = 450
    }: Props = $props();

    interface Triangle {
        x: number;
        y: number;
        size: number;
        rotation: number;
        driftX: number;
        driftY: number;
        color: string;
        maxAlpha: number;
        ageMs: number;
        lifetimeMs: number;
    }

    let canvas: HTMLCanvasElement;

    function randomBetween(min: number, max: number): number {
        return min + Math.random() * (max - min);
    }

    function createTriangle(width: number, height: number): Triangle {
        const size = randomBetween(minSize, maxSize);
        const palette = colors.length > 0 ? colors : ['#767e8b'];

        return {
            x: randomBetween(0, width),
            y: randomBetween(0, height),
            size,
            rotation: randomBetween(0, Math.PI * 2),
            driftX: randomBetween(-8, 8),
            driftY: randomBetween(-8, 8),
            color: palette[Math.floor(Math.random() * palette.length)]!,
            maxAlpha: randomBetween(0.12, 0.45),
            ageMs: 0,
            lifetimeMs: randomBetween(2400, 5200)
        };
    }

    function getFadeAlpha(tri: Triangle): number {
        const progress = Math.min(1, tri.ageMs / tri.lifetimeMs);
        // Smooth bell curve: 0 -> maxAlpha -> 0 using sin(pi * progress)
        return Math.sin(Math.PI * progress) * tri.maxAlpha;
    }

    function drawTriangle(ctx: CanvasRenderingContext2D, tri: Triangle, alpha: number): void {
        if (alpha <= 0.005) return;

        ctx.save();
        ctx.translate(tri.x, tri.y);
        ctx.rotate(tri.rotation);
        ctx.globalAlpha = alpha;

        const r = tri.size / Math.sqrt(3);
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(tri.size / 2, r / 2);
        ctx.lineTo(-tri.size / 2, r / 2);
        ctx.closePath();

        ctx.fillStyle = tri.color;
        ctx.fill();
        ctx.restore();
    }

    onMount(() => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 0;
        let height = 0;
        let triangles: Triangle[] = [];
        let rafId = 0;
        let lastTime = performance.now();
        let spawnAccumulator = spawnIntervalMs;

        function resize(): void {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resize();
        window.addEventListener('resize', resize);

        for (let i = 0; i < Math.min(8, maxTriangles); i++) {
            const initial = createTriangle(width, height);
            initial.ageMs = randomBetween(0, initial.lifetimeMs * 0.6);
            triangles.push(initial);
        }

        function frame(now: number): void {
            const dtMs = Math.min(now - lastTime, 100);
            const dtSec = dtMs / 1000;
            lastTime = now;

            spawnAccumulator += dtMs;
            if (spawnAccumulator >= spawnIntervalMs && triangles.length < maxTriangles) {
                spawnAccumulator = 0;
                triangles.push(createTriangle(width, height));
            }

            ctx!.clearRect(0, 0, width, height);

            const nextTriangles: Triangle[] = [];
            for (const tri of triangles) {
                tri.ageMs += dtMs;
                if (tri.ageMs < tri.lifetimeMs) {
                    tri.x += tri.driftX * dtSec;
                    tri.y += tri.driftY * dtSec;
                    drawTriangle(ctx!, tri, getFadeAlpha(tri));
                    nextTriangles.push(tri);
                }
            }
            triangles = nextTriangles;

            rafId = requestAnimationFrame(frame);
        }

        rafId = requestAnimationFrame(frame);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
        };
    });
</script>

<canvas
        bind:this={canvas}
        aria-hidden="true"
        class="pointer-events-none fixed inset-0 z-0"
></canvas>