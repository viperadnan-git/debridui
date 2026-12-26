export const SEARCH_INPUT_ID = "search-input";

let requested = false;

/** Focuses the search page's input, or has it take focus once the page opens */
export function focusSearchInput() {
    const input = document.getElementById(SEARCH_INPUT_ID);
    if (input) input.focus({ preventScroll: true });
    else requested = true;
}

export function takeFocusRequest() {
    const wasRequested = requested;
    requested = false;
    return wasRequested;
}
