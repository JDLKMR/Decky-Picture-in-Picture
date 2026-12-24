import { quickAccessMenuClasses } from "@decky/ui";
import { useEffect, useRef } from "react";

const QAM_BACKGROUND = '#0e141b';

/** Nearest painted colour behind the header, so it blends in with any theme. */
const backgroundBehind = (element: HTMLElement) => {
    for (let node = element.parentElement; node; node = node.parentElement) {
        const color = node.ownerDocument.defaultView?.getComputedStyle(node).backgroundColor;
        if (color && color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') return color;
    }
    return QAM_BACKGROUND;
}

export const Title = () => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Decky's sticky header has no z-index, so later controls paint over it
        const header = ref.current?.parentElement;
        if (!header) return;

        const { zIndex, background } = header.style;
        header.style.zIndex = '10';
        header.style.background = backgroundBehind(header);

        // Decky reuses this element for other plugins, so put it back
        return () => {
            header.style.zIndex = zIndex;
            header.style.background = background;
        };
    }, []);

    return <div ref={ref} className={quickAccessMenuClasses.Title}>Picture-in-Picture</div>;
}
