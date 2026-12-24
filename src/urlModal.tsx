import {
    TextField,
    ConfirmModal,
    ModalRootProps
} from "@decky/ui";
import { useState } from "react";

import { modalWithState } from "./modal";
import { useGlobalState } from "./globalState";
import { useHiddenPip } from "./useHiddenPip";
import { addUrl, editUrl, normalizeUrl, removeUrl } from "./urls";

interface UrlModalProps extends ModalRootProps {
    mode: 'add' | 'edit'
}

const UrlModal = ({ mode, ...props }: UrlModalProps) => {
    const [{ url }, setGlobalState] = useGlobalState();
    const [field, setField] = useState(mode == 'edit' ? url : '');
    useHiddenPip();

    return <ConfirmModal
        {...props}
        strTitle={mode == 'add' ? 'Add address' : 'Edit address'}
        onOK={() => {
            const next = normalizeUrl(field);
            if (!next) return;

            setGlobalState(state => mode == 'add'
                ? addUrl(state, next)
                : editUrl(state, next));
        }}
        onCancel={() => { }}>
        <TextField
            value={field}
            onChange={e => setField(e.target.value)} />
    </ConfirmModal>;
}

const RemoveUrlModal = (props: ModalRootProps) => {
    const [{ url }, setGlobalState] = useGlobalState();
    const [target] = useState(url);
    useHiddenPip();

    return <ConfirmModal
        {...props}
        strTitle='Remove address?'
        strDescription={target}
        strOKButtonText='Remove'
        onOK={() => setGlobalState(state => removeUrl(state, target))}
        onCancel={() => { }} />;
}

export const UrlModalWithState = modalWithState(UrlModal);
export const RemoveUrlModalWithState = modalWithState(RemoveUrlModal);
