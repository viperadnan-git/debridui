"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

/** The browser's bar follows the app's theme, not the device's */
export function ThemeColor() {
    const { resolvedTheme } = useTheme();
    // The server cannot know the theme, so it changes after hydration
    const [color, setColor] = useState("#000000");
    useEffect(() => setColor(resolvedTheme === "light" ? "#ffffff" : "#000000"), [resolvedTheme]);

    return <meta name="theme-color" content={color} />;
}
