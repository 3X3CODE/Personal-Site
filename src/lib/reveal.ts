export type Anim =
    | 'fade' | 'up' | 'down' | 'left' | 'right'
    | 'bounce-up' | 'zoom' | 'pop' | 'flip' | 'tilt';

type Options = {
    anim?: Anim;
    delay?: number;     // ms, for staggering (only applies when appearing)
    duration?: number;  // ms, overrides the default
    once?: boolean;     // true = never reverses
};

export function reveal(node: HTMLElement, { anim = 'up', delay = 0, duration, once = false }: Options = {}) {
    node.classList.add('reveal');
    node.dataset.anim = anim;
    node.style.setProperty('--reveal-delay', `${delay}ms`);
    if (duration) node.style.setProperty('--reveal-duration', `${duration}ms`);

    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
                node.classList.add('revealed');
                if (once) observer.disconnect();
            } else if (entry.boundingClientRect.top >= (entry.rootBounds?.bottom ?? window.innerHeight)) {

                node.classList.remove('revealed');
            }
        },
        { rootMargin: '0px 0px -10% 0px' }
    );
    observer.observe(node);

    return { destroy: () => observer.disconnect() };
}