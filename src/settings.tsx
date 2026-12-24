import {
    PanelSection,
    PanelSectionRow,
    SliderField,
    showModal,
    ButtonItem,
    ToggleField,
    DialogButton,
    Focusable
} from "@decky/ui";
import { useEffect } from "react";

import { describeScreen, getScreenSize, Position, PRESETS, ViewMode } from "./util";
import { useGlobalState } from "./globalState";
import { RemoveUrlModalWithState, UrlModalWithState } from "./urlModal";
import { shortUrl } from "./urls";
import { PipDropdown } from "./dropdown";

export const Settings = () => {
    const [{ viewMode, posX, posY, margin, url, urls, size, width, screenSize, opacity }, setGlobalState, stateContext] = useGlobalState();

    useEffect(() => {
        // Opening the menu only makes an already-open PiP visible again;
        // it never opens a closed one. That requires the "Open" button.
        setGlobalState(state => ({
            ...state,
            visible: true
        }));
    }, []);

    const positionOptions = [
        { label: 'Top Left', data: Position.TopLeft },
        { label: 'Top', data: Position.Top },
        { label: 'Top Right', data: Position.TopRight },
        { label: 'Right', data: Position.Right },
        { label: 'Bottom Right', data: Position.BottomRight },
        { label: 'Bottom', data: Position.Bottom },
        { label: 'Bottom Left', data: Position.BottomLeft },
        { label: 'Left', data: Position.Left },
    ];

    // no match means the sliders have moved it off every preset
    const preset = positionOptions.find(({ data }) =>
        PRESETS[data][0] === posX && PRESETS[data][1] === posY)?.data;

    const detected = getScreenSize();
    const screenOptions = [
        { label: `Auto (${detected.width}×${detected.height})`, data: 'auto' },
        ...['854x534', '1280x720', '1536x864', '1920x1080', '2560x1440'].map(data =>
            ({ label: data.replace('x', '×'), data }))
    ];

    const urlButtonStyle = { flex: 1, minWidth: 0, padding: '10px 0' };

    return <>
        <PanelSection>
            {viewMode == ViewMode.Closed && <>
                <PanelSectionRow>
                    <ButtonItem
                        bottomSeparator="none"
                        layout="below"
                        onClick={() => setGlobalState(state => ({
                            ...state,
                            viewMode: ViewMode.Picture
                        }))}>
                        Open
                    </ButtonItem>
                </PanelSectionRow>
            </>}
            {viewMode != ViewMode.Closed && <>
                <PanelSectionRow>
                    <PipDropdown
                        title='Address'
                        layout="below"
                        bottomSeparator="none"
                        state={stateContext}
                        selected={url}
                        options={urls.map(u => ({ label: shortUrl(u), data: u }))}
                        onChange={url => setGlobalState(state => ({ ...state, url }))} />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ButtonItem
                        layout="below"
                        bottomSeparator="none"
                        onClick={() => setGlobalState(state => ({
                            ...state,
                            visible: true,
                            reload: state.reload + 1
                        }))}>
                        Refresh
                    </ButtonItem>
                </PanelSectionRow>
                <PanelSectionRow>
                    <Focusable style={{ display: 'flex', gap: 8 }} flow-children="horizontal">
                        <DialogButton
                            style={urlButtonStyle}
                            onClick={() => showModal(<UrlModalWithState mode='add' value={stateContext} />)}>
                            Add
                        </DialogButton>
                        <DialogButton
                            style={urlButtonStyle}
                            onClick={() => showModal(<UrlModalWithState mode='edit' value={stateContext} />)}>
                            Edit
                        </DialogButton>
                        <DialogButton
                            style={urlButtonStyle}
                            disabled={urls.length < 2}
                            onClick={() => showModal(<RemoveUrlModalWithState value={stateContext} />)}>
                            Remove
                        </DialogButton>
                    </Focusable>
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label='Expand'
                        checked={viewMode == ViewMode.Expand}
                        onChange={checked => {
                            setGlobalState(state => ({
                                ...state,
                                viewMode: checked
                                    ? ViewMode.Expand
                                    : ViewMode.Picture
                            }))
                        }} />
                </PanelSectionRow>
            </>}
            {viewMode != ViewMode.Closed && <>
                <PanelSectionRow>
                    <SliderField
                        label='Opacity'
                        value={opacity}
                        onChange={opacity =>
                            setGlobalState(state => ({
                                ...state,
                                opacity,
                                visible: true
                            }))}
                        min={20}
                        max={100}
                        step={10}
                        showValue={true}
                        valueSuffix='%' />
                </PanelSectionRow>
            </>}
            {viewMode == ViewMode.Picture && <>
                <PanelSectionRow>
                    <PipDropdown
                        title='View'
                        layout="below"
                        state={stateContext}
                        selected={preset}
                        options={positionOptions}
                        onChange={position => setGlobalState(state => ({
                            ...state,
                            posX: PRESETS[position!][0],
                            posY: PRESETS[position!][1],
                            viewMode: ViewMode.Picture
                        }))} />
                </PanelSectionRow>
                <PanelSectionRow>
                    <SliderField
                        label='Horizontal position'
                        value={posX}
                        onChange={posX =>
                            setGlobalState(state => ({
                                ...state,
                                posX,
                                visible: true,
                                viewMode: ViewMode.Picture
                            }))}
                        min={0}
                        max={100}
                        step={2}
                        showValue={true}
                        valueSuffix='%' />
                </PanelSectionRow>
                <PanelSectionRow>
                    <SliderField
                        label='Vertical position'
                        value={posY}
                        onChange={posY =>
                            setGlobalState(state => ({
                                ...state,
                                posY,
                                visible: true,
                                viewMode: ViewMode.Picture
                            }))}
                        min={0}
                        max={100}
                        step={2}
                        showValue={true}
                        valueSuffix='%' />
                </PanelSectionRow>
                <PanelSectionRow>
                    <SliderField
                        label='Size'
                        value={Math.round(size * 100)}
                        onChange={percent =>
                            setGlobalState(state => ({
                                ...state,
                                size: percent / 100,
                                visible: true,
                                viewMode: ViewMode.Picture
                            }))}
                        min={30}
                        max={130}
                        step={5}
                        showValue={true}
                        valueSuffix='%' />
                </PanelSectionRow>
                <PanelSectionRow>
                    <SliderField
                        label='Width'
                        value={Math.round(width * 100)}
                        onChange={percent =>
                            setGlobalState(state => ({
                                ...state,
                                width: percent / 100,
                                visible: true,
                                viewMode: ViewMode.Picture
                            }))}
                        min={50}
                        max={150}
                        step={5}
                        showValue={true}
                        valueSuffix='%' />
                </PanelSectionRow>
                <PanelSectionRow>
                    <SliderField
                        label='Margin'
                        value={margin}
                        onChange={margin =>
                            setGlobalState(state => ({
                                ...state,
                                margin,
                                visible: true,
                                viewMode: ViewMode.Picture
                            }))}
                        min={0}
                        max={60}
                        step={15}
                        notchCount={3}
                        notchTicksVisible={true}
                        notchLabels={[
                            { label: "S", notchIndex: 0, value: 0 },
                            { label: "M", notchIndex: 1, value: 30 },
                            { label: "L", notchIndex: 2, value: 60 },
                        ]} />
                </PanelSectionRow>
            </>}
            {viewMode != ViewMode.Closed && <>
                <PanelSectionRow>
                    <PipDropdown
                        title='Screen size'
                        layout="below"
                        description={describeScreen()}
                        state={stateContext}
                        selected={screenSize}
                        options={screenOptions}
                        onChange={screenSize => setGlobalState(state => ({ ...state, screenSize }))} />
                </PanelSectionRow>
            </>}
            {viewMode != ViewMode.Closed && <>
                <PanelSectionRow>
                    <ButtonItem
                        bottomSeparator="none"
                        layout="below"
                        onClick={() => setGlobalState(state => ({
                            ...state,
                            viewMode: ViewMode.Closed
                        }))}>
                        Close
                    </ButtonItem>
                </PanelSectionRow>
            </>}
        </PanelSection>
    </>;
};