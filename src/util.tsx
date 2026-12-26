import { Router } from "@decky/ui";

// The Deck's own UI resolution. Margins and the keyboard height are designed
// against this and scaled to whatever screen is actually in use.
export const BASE_SCREEN_WIDTH = 854;
export const BASE_SCREEN_HEIGHT = 534;

export const PICTURE_WIDTH_RATIO = 0.4;
export const PICTURE_ASPECT = 1.85;

const mainWindow = (): Window | undefined =>
    (Router.WindowStore?.GamepadUIMainWindowInstance as any)?.BrowserWindow;

// kept so that a momentary empty reading doesn't drop us back to the Deck's size
let lastReading: { width: number, height: number, ratio: number } | undefined;

// Physical pixels per SetBounds unit, measured from the PiP page itself. Steam
// doesn't always use the same scale here as it does for its own window.
let viewScale: number | undefined;

export const setViewScale = (scale: number) => {
    if (!(scale >= 0.25 && scale <= 4)) return;
    // ignore rounding noise so the window doesn't creep
    if (viewScale && Math.abs(scale / viewScale - 1) < 0.02) return;
    console.log(`PiP: view scale ${scale.toFixed(3)}`);
    viewScale = scale;
}

const readWindow = () => {
    const window = mainWindow();
    if (window?.innerWidth && window?.innerHeight) {
        lastReading = {
            width: window.innerWidth,
            height: window.innerHeight,
            ratio: window.devicePixelRatio || 1
        };
    }
    return lastReading;
}

/**
 * Size of the screen in the units SetBounds uses. `override` is either 'auto'
 * or a fixed "WIDTHxHEIGHT" picked by the user.
 */
export const getScreenSize = (override = 'auto') => {
    if (override !== 'auto') {
        const [width, height] = override.split('x').map(Number);
        return { width, height };
    }

    const reading = readWindow();
    if (!reading) return { width: BASE_SCREEN_WIDTH, height: BASE_SCREEN_HEIGHT };

    // until the view has been measured, assume it shares the window's scale
    const factor = viewScale ? reading.ratio / viewScale : 1;
    return {
        width: Math.round(reading.width * factor),
        height: Math.round(reading.height * factor)
    };
}

/** How much of the screen's width another Steam window (a side menu) covers. */
export const widthFraction = (outerWidth: number) => {
    const window = mainWindow();
    const full = window?.outerWidth || window?.innerWidth || BASE_SCREEN_WIDTH;
    return Math.min(outerWidth / full, 1);
}

/** Raw readings, shown in settings to help track down bad detection. */
export const describeScreen = () => {
    const window = mainWindow();
    return `Window reads ${window?.innerWidth}×${window?.innerHeight} `
        + `at ${window?.devicePixelRatio?.toFixed(2)}x, `
        + `display reads ${window?.screen?.width}×${window?.screen?.height}, `
        + `PiP scale ${viewScale?.toFixed(2) ?? 'not measured'}`;
}

export enum ViewMode {
    Expand = 1,
    Picture = 2,
    Closed = 3
}

export enum Position {
    Top,
    TopRight,
    Right,
    BottomRight,
    Bottom,
    BottomLeft,
    Left,
    TopLeft
}

/** Where each preset sits, as [x, y] percent of the free space around the window. */
export const PRESETS: Record<Position, [number, number]> = {
    [Position.TopLeft]: [0, 0],
    [Position.Top]: [50, 0],
    [Position.TopRight]: [100, 0],
    [Position.Right]: [100, 50],
    [Position.BottomRight]: [100, 100],
    [Position.Bottom]: [50, 100],
    [Position.BottomLeft]: [0, 100],
    [Position.Left]: [0, 50],
};