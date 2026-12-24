import { useEffect } from "react";

import { useGlobalState } from "./globalState";

// the browser view draws over Steam's UI, so hide it while a modal or menu is up
export const useHiddenPip = () => {
    const [, setGlobalState] = useGlobalState();

    useEffect(() => {
        setGlobalState(state => ({ ...state, visible: false }));
        return () => setGlobalState(state => ({ ...state, visible: true }));
    }, []);
}
