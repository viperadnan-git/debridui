"use client";

import { useQueryState } from "nuqs";
import { useState } from "react";

/** Email awaiting its verification code, kept in `?verify=` so the code step survives a refresh. */
export function usePendingVerification() {
    const [pendingEmail, setParam] = useQueryState("verify");
    // Only true when this page just sent a code; a refreshed `?verify=` URL has no fresh send to wait on
    const [codeJustSent, setCodeJustSent] = useState(false);

    function setPendingEmail(email: string | null, { codeSent = true } = {}) {
        setParam(email || null);
        setCodeJustSent(!!email && codeSent);
    }

    return { pendingEmail, setPendingEmail, codeJustSent };
}
