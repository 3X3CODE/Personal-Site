<script lang="ts">
    import { onMount } from 'svelte';

    let {
        /** The text to turn into ASCII art. */
        text,
        /** Must be the SAME font your current heading uses, so the shapes match. */
        fontFamily = "'Zen Dots', sans-serif",
        fontWeight = '400',
        /** How many characters wide the art is. More = sharper, but needs a smaller `size`. */
        cols = 90,
        /** Height/width ratio of one character cell (monospace chars are ~2x taller than wide). */
        aspect = 2,
        /** CSS font-size of the <pre>. Any CSS length, e.g. "7px" or "clamp(4px, 0.9vw, 9px)". */
        size = '7px',
        /** Character used for the inside of the letters. Use ' ' for an outline-only look. */
        fill = '#',
        /** Pass Tailwind background classes here for the colour/gradient. */
        class: className = ''
    }: {
        text: string;
        fontFamily?: string;
        fontWeight?: string;
        cols?: number;
        aspect?: number;
        size?: string;
        fill?: string;
        class?: string;
    } = $props();

    let art = $state('');

    onMount(async () => {
        await document.fonts.load(`${fontWeight} 100px ${fontFamily}`, text);
        await document.fonts.ready;
        art = render();
    });

    function render(): string {
        const FS = 240;
        const font = `${fontWeight} ${FS}px ${fontFamily}`;
        const probe = document.createElement('canvas').getContext('2d')!;
        probe.font = font;
        const m = probe.measureText(text);

        const pad = 8;
        const w = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + pad * 2;
        const h = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + pad * 2;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
        ctx.font = font;
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#000';
        ctx.fillText(text, pad + m.actualBoundingBoxLeft, pad + m.actualBoundingBoxAscent);

        const cellH = (w / cols) * aspect;
        const rows = Math.max(1, Math.round(h / cellH));
        const px = ctx.getImageData(0, 0, w, h).data;
        const cov = new Float32Array(cols * rows);

        for (let r = 0; r < rows; r++) {
            const y0 = Math.floor((r * h) / rows);
            const y1 = Math.max(y0 + 1, Math.floor(((r + 1) * h) / rows));
            for (let c = 0; c < cols; c++) {
                const x0 = Math.floor((c * w) / cols);
                const x1 = Math.max(x0 + 1, Math.floor(((c + 1) * w) / cols));
                let sum = 0;
                for (let y = y0; y < y1; y++) {
                    for (let x = x0; x < x1; x++) sum += px[(y * w + x) * 4 + 3];
                }
                cov[r * cols + c] = sum / ((y1 - y0) * (x1 - x0) * 255);
            }
        }

        const get = (r: number, c: number) =>
            r < 0 || c < 0 || r >= rows || c >= cols ? 0 : cov[r * cols + c];

        const lines: string[] = [];
        for (let r = 0; r < rows; r++) {
            let line = '';
            for (let c = 0; c < cols; c++) {
                const v = get(r, c);

                const gx =
                    get(r - 1, c + 1) + 2 * get(r, c + 1) + get(r + 1, c + 1) -
                    (get(r - 1, c - 1) + 2 * get(r, c - 1) + get(r + 1, c - 1));
                const gy =
                    (get(r + 1, c - 1) + 2 * get(r + 1, c) + get(r + 1, c + 1) -
                        (get(r - 1, c - 1) + 2 * get(r - 1, c) + get(r - 1, c + 1))) / aspect;

                const mag = Math.hypot(gx, gy);

                if (v > 0.12 && mag > 1.0) {
                    const deg = (Math.atan2(gy, gx) * 180) / Math.PI;
                    const ad = Math.abs(deg);
                    if (ad <= 14 || ad >= 166) line += '|';
                    else if (ad <= 36) line += '(';
                    else if (ad >= 144) line += ')';
                    else if (ad > 80 && ad < 100) line += deg > 0 ? '-' : '_';
                    else line += gx * gy > 0 ? '/' : '\\';
                } else if (v > 0.5) {
                    line += fill;
                } else {
                    line += ' ';
                }
            }
            lines.push(line.replace(/\s+$/, ''));
        }

        while (lines.length && !lines[0].trim()) lines.shift();
        while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
        return lines.join('\n');
    }
</script>

<div role="img" aria-label={text}>
    {#if art}
    <pre
            aria-hidden="true"
            class="m-0 w-max select-none bg-clip-text font-mono font-bold text-transparent {className}"
            style="font-size: {size}; line-height: {aspect * 0.6};">{art}</pre>
    {/if}
</div>