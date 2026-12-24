import { callable } from "@decky/api";
import { StateManager } from "cotton-box";

import { State } from "./globalState";
import { Position, PRESETS } from "./util";

// `position` is only found in settings saved by older versions
type Saved = Partial<State> & { position?: Position };

const loadSettings = callable<[], Saved | null>("load_settings");
const saveSettings = callable<[settings: Saved], void>("save_settings");

/** The part of the state that goes to disk. */
const pick = ({ posX, posY, margin, size, width, screenSize, opacity, url, urls }: State) =>
    ({ posX, posY, margin, size, width, screenSize, opacity, url, urls });

/** Fills in anything a saved copy is missing. */
export const fromSaved = (saved: Saved) => {
    // versions before 1.1.0 only saved a single `url`, so seed the list with it
    const url = saved.url || "https://netflix.com";
    const urls = saved.urls?.length ? saved.urls : [url];
    const [posX, posY] = PRESETS[saved.position ?? Position.TopRight];

    return pick({
        posX,
        posY,
        margin: 30,
        size: 1,
        width: 1,
        screenSize: 'auto',
        opacity: 100,
        ...saved,
        url,
        urls: urls.includes(url) ? urls : [...urls, url],
    } as State);
}

/** Loads the settings file into the state, then writes every change back to it. */
export const persist = async (state: StateManager<State>) => {
    // a failed read throws here, so an unreadable file is never overwritten
    const file = await loadSettings();
    // settings used to live in Steam's localStorage, so carry them over once
    const saved: Saved = file ?? JSON.parse(localStorage.getItem('pip') ?? '{}');
    state.set({ ...state.get(), ...fromSaved(saved) });

    let last = file ? JSON.stringify(pick(state.get())) : '';
    const save = async (current: State) => {
        const settings = pick(current);
        const json = JSON.stringify(settings);
        if (json === last) return;
        last = json;
        await saveSettings(settings);
    };

    state.watch(current => {
        save(current).catch(e => console.warn("PiP: unable to save settings", e));
    });
    await save(state.get());
    localStorage.removeItem('pip');
}
