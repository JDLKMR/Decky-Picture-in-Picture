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
let lastReading: { width: number, height: number } | undefined;

/**
 * Size of the screen PiP is positioned on. `override` is either 'auto'
 * or a fixed "WIDTHxHEIGHT" picked by the user.
 */
export const getScreenSize = (override = 'auto') => {
    if (override !== 'auto') {
        const [width, height] = override.split('x').map(Number);
        return { width, height };
    }

    const window = mainWindow();
    if (window?.innerWidth && window?.innerHeight) {
        lastReading = { width: window.innerWidth, height: window.innerHeight };
    }

    return lastReading ?? { width: BASE_SCREEN_WIDTH, height: BASE_SCREEN_HEIGHT };
}

/** Raw readings, shown in settings to help track down bad detection. */
export const describeScreen = () => {
    const window = mainWindow();
    return `Window reads ${window?.innerWidth}×${window?.innerHeight}, `
        + `display reads ${window?.screen?.width}×${window?.screen?.height}`;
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