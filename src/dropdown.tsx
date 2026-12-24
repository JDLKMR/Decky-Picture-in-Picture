import { ButtonItem, ButtonItemProps, Menu, MenuItem, showContextMenu } from "@decky/ui";
import { StateManager } from "cotton-box";

import { GlobalContext, State } from "./globalState";
import { useHiddenPip } from "./useHiddenPip";

// lives inside the menu: hides PiP while mounted, restores it on any kind of close
const HidePip = () => {
    useHiddenPip();
    return null;
}

interface PipDropdownProps<T> extends Omit<ButtonItemProps, 'onClick' | 'children' | 'onChange'> {
    title: string
    selected: T
    options: { label: string, data: T }[]
    state: StateManager<State>
    onChange: (data: T) => void
}

/**
 * DropdownItem only reports a menu opening and a new choice, never a cancel,
 * so this builds the menu itself.
 */
export const PipDropdown = <T,>({ title, selected, options, state, onChange, ...props }: PipDropdownProps<T>) => {
    const current = options.find(option => option.data === selected)?.label ?? 'Custom';

    const openMenu = (e: any) => showContextMenu(
        <Menu label={title}>
            <GlobalContext.Provider value={state}>
                <HidePip />
            </GlobalContext.Provider>
            {options.map(option =>
                <MenuItem
                    key={String(option.data)}
                    selected={option.data === selected}
                    onClick={() => onChange(option.data)}>
                    {option.label}
                </MenuItem>)}
        </Menu>,
        e?.currentTarget ?? window);

    return <ButtonItem {...props} label={title} onClick={openMenu}>{current}</ButtonItem>;
};
