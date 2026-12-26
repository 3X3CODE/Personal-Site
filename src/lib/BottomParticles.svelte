<script lang="ts">
    import { onMount } from 'svelte';

    interface Props {
        colors?: string[];
        count?: number;
        minSize?: number;
        maxSize?: number;
        minSpeed?: number;
        maxSpeed?: number;
    }

    let {
        colors = ['#d8b4fe', '#c084fc', '#a855f7', '#e9d5ff'],
        count = 32,
        minSize = 2,
        maxSize = 5,
        minSpeed = 24,
        maxSpeed = 68
    }: Props = $props();

    interface Particle {
        x: number;
        y: number;
        vx: number;
        vy: number;
        size: number;
        alpha: number;
        maxAlpha: number;
        age: number;
        life: number;
        wobbleAmp: number;
        wobbleFreq: number;
        phase: number;
        color: string;
    }

    let canvas: HTMLCanvasElement;

    function rand(min: number, max: number) {
        return min + Math.random() * (max - min);
    }

    function createParticle(width: number, height: number, staggerStart = false): Particle {
        const life = rand(4.5, 9.5);
        const maxAlpha = rand(0.25, 0.75);
        return {
            x: rand(0, width),
            y: height + rand(4, 24),
            vx: rand(-10, 10),
            vy: rand(minSpeed, maxSpeed),
            size: rand(minSize, maxSize),
            alpha: 0,
            maxAlpha,
            age: staggerStart ? rand(0, life) : 0,
            life,
            wobbleAmp: rand(8, 28),
            wobbleFreq: rand(1, 2.6),
            phase: rand(0, Math.PI * 2),
            color: colors[Math.floor(Math.random() * colors.length)] ?? '#d8b4fe'
        };
    }

    onMount(() => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let particles: Particle[] = [];
        let rafId = 0;
        let lastTime = performance.now();

        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();
        particles = Array.from({ length: count }, () => createParticle(width, height, true));

        const handleResize = () => {
            resize();
        };
        window.addEventListener('resize', handleResize);

        const frame = (now: number) => {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.age += dt;

                if (p.age >= p.life || p.y < -p.size * 3) {
                    particles[i] = createParticle(width, height, false);
                    continue;
                }

                const progress = p.age / p.life;
                const fadeIn = Math.min(progress / 0.15, 1);
                const fadeOut = 1 - Math.pow(Math.max((progress - 0.55) / 0.45, 0), 1.4);
                p.alpha = p.maxAlpha * fadeIn * fadeOut;

                const driftX = p.vx + Math.cos(p.age * p.wobbleFreq + p.phase) * p.wobbleAmp;
                p.x += driftX * dt;
                p.y -= p.vy * dt;

                ctx.save();
                ctx.globalAlpha = Math.max(0, p.alpha);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            rafId = requestAnimationFrame(frame);
        };

        rafId = requestAnimationFrame(frame);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', handleResize);
        };
    });
</script>

<canvas
        bind:this={canvas}
        aria-hidden="true"
        class="pointer-events-none fixed inset-0 z-0"
></canvas>