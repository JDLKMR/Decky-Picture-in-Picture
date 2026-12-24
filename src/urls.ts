import { State } from "./globalState";

/** Trims input and assumes https when no scheme is typed. */
export const normalizeUrl = (input: string) => {
    const url = input.trim();
    if (!url || url.includes("://") || /^(about|data):/i.test(url)) return url;
    return `https://${url}`;
}

/** Compact form for the narrow Quick Access Menu. */
export const shortUrl = (url: string) => {
    const short = url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
    return short.length > 32 ? `${short.slice(0, 31)}…` : short;
}

export const addUrl = (state: State, url: string): State => ({
    ...state,
    url,
    urls: state.urls.includes(url) ? state.urls : [...state.urls, url]
});

export const editUrl = (state: State, url: string): State => ({
    ...state,
    url,
    urls: [...new Set(state.urls.map(u => u === state.url ? url : u))]
});

export const removeUrl = (state: State, url: string): State => {
    const urls = state.urls.filter(u => u !== url);
    if (!urls.length) return state;

    const next = Math.min(state.urls.indexOf(url), urls.length - 1);

    return {
        ...state,
        urls,
        url: state.url === url ? urls[next] : state.url
    };
}
