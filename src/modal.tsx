import React from "react";
import { StateManager } from "cotton-box";
import { ModalRootProps } from "@decky/ui";

import { State, GlobalContext } from "./globalState";

export const modalWithState = <P extends ModalRootProps>(Component: React.FC<P>) => {
    return ({ value, ...props }: P & { value: StateManager<State> }) =>
        <GlobalContext.Provider value={value}>
            <Component {...(props as unknown as P)} />
        </GlobalContext.Provider>;
}
