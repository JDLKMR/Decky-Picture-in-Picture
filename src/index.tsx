import { FaTv } from "react-icons/fa";
import { StateManager } from "cotton-box";
import { definePlugin, routerHook, } from "@decky/api";

import { PipOuter } from "./pip";
import { Settings } from "./settings";
import { Title } from "./title";
import { fromSaved, persist } from "./storage";
import { ViewMode } from "./util";
import { State, GlobalContext } from "./globalState";

export default definePlugin(() => {
    const state = new StateManager<State>({
        ...fromSaved({}),
        viewMode: ViewMode.Closed,
        visible: true,
        reload: 0
    });

    persist(state).catch(e => console.warn("PiP: unable to load settings", e));

    routerHook.addGlobalComponent("PictureInPicture", () => {
        return <GlobalContext.Provider value={state}>
            <PipOuter />
        </GlobalContext.Provider>
    });

    return {
        name: "Picture-in-Picture",
        titleView: <Title />,
        icon: <FaTv />,
        content:
            <GlobalContext.Provider value={state}>
                <Settings />
            </GlobalContext.Provider>,
        onDismount() {
            routerHook.removeGlobalComponent("PictureInPicture");
        },
    };
});
