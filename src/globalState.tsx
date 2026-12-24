import { StateManager } from 'cotton-box';
import { useContext, createContext } from 'react';

import { ViewMode } from './util';
import { useStateValue } from 'cotton-box-react';

export interface State {
    viewMode: ViewMode,
    posX: number
    posY: number
    visible: boolean
    margin: number
    size: number
    width: number
    screenSize: string
    opacity: number
    url: string
    urls: string[]
    reload: number
}

export const GlobalContext = createContext(new StateManager<State>({} as State));

export const useGlobalState = () => {
    const context = useContext(GlobalContext);
    const state = useStateValue(context);

    const setState = (setter: (state: State) => State) =>
        context.set(setter(context.get()))

    return [state, setState, context] as [State, (setter: (state: State) => State) => void, StateManager<State>];
};
