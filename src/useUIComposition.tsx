import { findModuleExport, findVar } from "@decky/ui";
import { useEffect } from "react";

export enum UIComposition {
    Hidden = 0,
    Notification = 1,
    Overlay = 2,
    Opaque = 3,
    OverlayKeyboard = 4,
}

type UseUIComposition = (composition: UIComposition) => {
    releaseComposition: () => void;
};

const NOOP_RESULT = { releaseComposition: () => { } };

const sourceOf = (value: unknown): string | undefined => {
    if (typeof value !== "function") return undefined;
    try {
        return Function.prototype.toString.call(value);
    } catch {
        return undefined;
    }
};

const callsCompositionRequests = (source: string) =>
    source.includes("AddMinimumCompositionStateRequest") &&
    source.includes("ChangeMinimumCompositionStateRequest") &&
    source.includes("RemoveMinimumCompositionStateRequest");

// Original match: the hook itself, not the manager class that stores the requests.
const isStrictHook = (value: unknown) => {
    const source = sourceOf(value);
    return !!source && callsCompositionRequests(source) && !source.includes("m_mapCompositionStateRequests");
};

// Looser match for builds where the hook's text changed: small function, not a class.
const isLooseHook = (value: unknown) => {
    const source = sourceOf(value);
    return !!source && callsCompositionRequests(source) && !/^class[\s{]/.test(source) && source.length < 1500;
};

// Last resort: the object that owns the Add/Remove request methods.
const isCompositionManager = (value: any) =>
    !!value &&
    (typeof value === "object" || typeof value === "function") &&
    typeof value.AddMinimumCompositionStateRequest === "function" &&
    typeof value.RemoveMinimumCompositionStateRequest === "function";

const safe = <T,>(fn: () => T): T | undefined => {
    try {
        return fn();
    } catch (e) {
        console.warn("PiP: composition lookup threw", e);
        return undefined;
    }
};

const hookFromManager = (manager: any): UseUIComposition => (composition) => {
    useEffect(() => {
        let id: any;
        try {
            id = manager.AddMinimumCompositionStateRequest(composition);
        } catch (e) {
            console.warn("PiP: AddMinimumCompositionStateRequest failed", e);
        }
        return () => {
            try {
                manager.RemoveMinimumCompositionStateRequest(id);
            } catch { }
        };
    }, [composition]);
    return NOOP_RESULT;
};

let resolved: UseUIComposition | undefined;
let attempts = 0;

const resolve = (): UseUIComposition | undefined => {
    // Module export (webpack-style Steam, or an exported function on the ESM client)
    const strictExport = safe(() => findModuleExport((e: any) => isStrictHook(e)));
    if (typeof strictExport === "function") return (console.log("PiP: useUIComposition via strict export"), strictExport as UseUIComposition);

    // Unexported module variable (ESM Steam keeps many internals this way)
    const strictVar = safe(() => findVar((v: any) => isStrictHook(v)));
    if (typeof strictVar === "function") return (console.log("PiP: useUIComposition via strict var"), strictVar as UseUIComposition);

    const looseVar = safe(() => findVar((v: any) => isLooseHook(v))) ?? safe(() => findModuleExport((e: any) => isLooseHook(e)));
    if (typeof looseVar === "function") return (console.log("PiP: useUIComposition via loose match"), looseVar as UseUIComposition);

    const manager = safe(() => findVar((v: any) => isCompositionManager(v))) ?? safe(() => findModuleExport((e: any) => isCompositionManager(e)));
    if (manager) return (console.log("PiP: useUIComposition rebuilt from composition manager"), hookFromManager(manager));

    return undefined;
};

/**
 * Keeps Steam's composition state high enough for the PiP browser view to show.
 * Never throws: if Steam's hook can't be found, PiP still opens (it may just not composite above the UI).
 */
export const useUIComposition: UseUIComposition = (composition) => {
    if (!resolved && attempts < 3) {
        attempts++;
        resolved = resolve();
        if (!resolved && attempts >= 3) console.warn("PiP: useUIComposition not found; continuing without it");
    }
    return resolved ? resolved(composition) : NOOP_RESULT;
};

export const UICompositionProxy = () => {
    useUIComposition(UIComposition.Notification);
    return null;
};
