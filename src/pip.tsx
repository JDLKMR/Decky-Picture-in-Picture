import { callable } from "@decky/api";
import {
    Router,
    WindowRouter,
    getGamepadNavigationTrees,
} from "@decky/ui";
import isEqual from "lodash/isEqual";
import { useEffect, useRef, useState } from "react";

import { useGlobalState } from "./globalState";
import { intersectRectangles } from "./geometry";
import { UIComposition, useUIComposition } from "./useUIComposition";
import {
    BASE_SCREEN_HEIGHT,
    BASE_SCREEN_WIDTH,
    getScreenSize,
    PICTURE_ASPECT,
    PICTURE_WIDTH_RATIO,
    setViewScale,
    ViewMode,
    widthFraction
} from "./util";

const setPipOpacity = callable<[opacity: number, url: string], void>("set_opacity");

const measureView = callable<[url: string, width: number, height: number],
    { width: number, height: number } | null>("measure_view");

interface BrowserProps {
    url: string
    opacity: number
    visible: boolean
    x: number
    y: number
    width: number
    height: number
    reload: number
}

const Browser = ({ url, opacity, visible, x, y, width, height, reload }: BrowserProps) => {
    useUIComposition(UIComposition.Notification);

    const [{ browser, view }] = useState<{ browser: any, view: any }>(() => {
        const root: WindowRouter & any = Router.WindowStore?.GamepadUIMainWindowInstance;
        const view = root.CreateBrowserView("pip");
        const browser = view.GetBrowser();

        window['pip' as any] = view;

        return {
            view,
            browser
        }
    });

    useEffect(() => {
        browser.SetVisible(visible);
    }, [visible]);

    useEffect(() => {
        view.LoadURL(url);
    }, [url]);

    // only reload on a new request, not when the viewer first opens
    const handledReload = useRef(reload);
    useEffect(() => {
        if (reload === handledReload.current) return;
        handledReload.current = reload;

        // Reload() keeps whatever page you've browsed to
        if (typeof view.Reload === 'function') view.Reload();
        else view.LoadURL(url);
    }, [reload]);

    useEffect(() => {
        browser.SetBounds(x, y, width, height);
    }, [x, y, width, height]);

    // compare the size we asked for with the size the page actually got
    useEffect(() => {
        if (!visible) return;

        let cancelled = false;
        let timer: ReturnType<typeof setTimeout>;
        let previous = 0;

        const measure = async () => {
            let delay = 1000;
            try {
                const size = await measureView(url, width, height);
                if (cancelled) return;
                const scale = size ? size.width / width : 0;
                // two matching readings, so a half-finished resize isn't used
                if (scale && Math.abs(scale - previous) < 0.02 * scale) {
                    setViewScale(scale);
                    delay = 3000;
                }
                previous = scale;
            } catch (e) {
                console.warn("PiP: unable to measure the view", e);
            }
            if (!cancelled) timer = setTimeout(measure, delay);
        };

        timer = setTimeout(measure, 1000);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [url, visible, width, height]);

    useEffect(() => {
        setPipOpacity(opacity, url).catch(e => console.warn("PiP: unable to set opacity", e));
    }, [opacity, url]);

    useEffect(() => {
        return () => {
            view.Destroy();
            // make sure nothing keeps dimming a page once the viewer is gone
            setPipOpacity(100, "").catch(() => { });
        };
    }, []);

    return null;
}

const getBounds = (document: any) => {
    if (!document?.defaultView) return null;

    return {
        x: document?.defaultView?.screenLeft,
        y: document?.defaultView?.screenTop,
        width: document?.defaultView?.outerWidth,
        height: document?.defaultView?.outerHeight,
    };
}

const getDeckComponentBounds = (screenSize: string) => {
    const screen = getScreenSize(screenSize);
    const keyboardHeight = 240 * screen.height / BASE_SCREEN_HEIGHT;
    const trees = getGamepadNavigationTrees();

    const nav = trees.find((tree: any) => tree?.id === 'MainNavMenuContainer')?.m_Root?.m_element?.ownerDocument.defaultView ?? null
    const navHidden = nav?.document.hidden;
    const navBounds = navHidden
        ? null
        : getBounds(nav?.document);

    const qam = trees.find((tree: any) => tree?.id === 'QuickAccess-NA')?.m_Root?.m_element?.ownerDocument.defaultView ?? null
    const qamHidden = qam?.document.hidden;
    const qamBounds = qamHidden
        ? null
        : getBounds(qam?.document);

    const virtualKeyboard = trees.find((tree: any) => tree?.id === 'virtual keyboard')?.m_Root?.m_element?.ownerDocument.defaultView ?? null
    const virtualKeyboardHidden = !virtualKeyboard;
    // this is a guess, gotta figure out how to inspect to keyboard DOM
    const virtualKeyboardBounds = virtualKeyboardHidden
        ? null
        : {
            x: 0,
            y: screen.height - keyboardHeight,
            width: screen.width,
            height: keyboardHeight
        };

    return {
        screen,
        nav: navBounds,
        qam: qamBounds,
        virtualKeyboard: virtualKeyboardBounds,
    }
}

const useDeckComponentBounds = (screenSize: string) => {
    const [state, setState] = useState(() => getDeckComponentBounds(screenSize));

    useEffect(() => {
        const update = () => setState(current => {
            const next = getDeckComponentBounds(screenSize);
            return isEqual(next, current)
                ? current
                : next;
        });

        update();
        const interval = setInterval(update, 250);

        return () => clearInterval(interval);
    }, [screenSize]);

    return state;
}

export const Pip = () => {
    const [{ viewMode, posX, posY, size, url, visible, opacity, reload, screenSize, ...settings }] = useGlobalState();
    const { screen, nav, qam, virtualKeyboard } = useDeckComponentBounds(screenSize);

    // size scales the whole window, width then stretches or narrows it
    const baseWidth = screen.width * PICTURE_WIDTH_RATIO * size;
    let pictureWidth = baseWidth * settings.width;
    let pictureHeight = baseWidth / PICTURE_ASPECT;
    const screenScale = screen.width / BASE_SCREEN_WIDTH;

    useEffect(() => {
        console.log(`PiP: screen size ${screen.width}x${screen.height}`);
    }, [screen.width, screen.height]);

    const navWidth = nav ? screen.width * widthFraction(nav.width) : 0;
    const qamWidth = qam ? screen.width * widthFraction(qam.width) : 0;

    const availableBounds = [{
        x: 0,
        y: 0,
        width: screen.width,
        height: screen.height
    }];

    if (nav) {
        availableBounds.push({
            x: navWidth,
            y: 0,
            width: screen.width - navWidth,
            height: screen.height
        });
    }

    if (qam) {
        availableBounds.push({
            x: 0,
            y: 0,
            width: screen.width - qamWidth,
            height: screen.height
        });
    }

    if (virtualKeyboard) {
        availableBounds.push({
            x: 0,
            y: 0,
            width: screen.width,
            height: screen.height - virtualKeyboard.height
        });
    }

    const bounds = intersectRectangles(availableBounds) ?? {
        x: 0,
        y: 0,
        width: screen.width,
        height: screen.height
    };

    const margin = screenScale * (viewMode == ViewMode.Expand
        ? 30
        : settings.margin);

    bounds.x += margin;
    bounds.y += margin;
    bounds.width -= margin * 2;
    bounds.height -= margin * 2;

    switch (viewMode) {
        case ViewMode.Expand: {
            // do nothing, screen is calculated initially to fullscreen
        } break;

        case ViewMode.Picture: {
            // a wide window mustn't spill past the space beside the menus
            pictureWidth = Math.min(pictureWidth, bounds.width);
            pictureHeight = Math.min(pictureHeight, bounds.height);

            bounds.x += (bounds.width - pictureWidth) * posX / 100;
            bounds.y += (bounds.height - pictureHeight) * posY / 100;

            bounds.width = pictureWidth;
            bounds.height = pictureHeight;
        } break;
    }

    return <Browser
        url={url}
        opacity={opacity}
        visible={visible}
        reload={reload}
        {...bounds} />;
}

export const PipOuter = () => {
    const [{ viewMode }] = useGlobalState();

    if (viewMode == ViewMode.Closed) {
        return null;
    }

    return <Pip />;
}