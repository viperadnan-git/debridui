export function Analytics() {
    // Destructured so the build does not inline it: a tag pasted into built code breaks on its quotes
    const { NEXT_PUBLIC_ANALYTICS_SCRIPT: scriptTag } = process.env;

    if (!scriptTag) {
        return null;
    }

    // biome-ignore lint/security/noDangerouslySetInnerHtml: the tag comes from whoever runs the server
    return <div dangerouslySetInnerHTML={{ __html: scriptTag }} />;
}
