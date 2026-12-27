"use client";

import { CaretRightIcon, CopyIcon, DownloadSimpleIcon, PlayCircleIcon } from "@phosphor-icons/react";
import { memo, useCallback, useMemo, useState } from "react";
import { List, type RowComponentProps } from "react-window";
import { toast } from "sonner";
import { Highlight } from "@/components/highlight";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useNodeSelectionState, useSelectionStore } from "@/features/files/stores/selection";
import { collectFileNodes, fetchDownloadLink } from "@/features/files/utils/file";
import { PreviewButton } from "@/features/preview/components/preview-button";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTouchSelect } from "@/hooks/use-touch-select";
import type { DebridFileNode, DebridLinkInfo, DebridNode } from "@/lib/debrid/types";
import { openInPlayer } from "@/lib/media/player";
import { MediaPlayer } from "@/lib/schemas";
import { cn, copyLinksToClipboard, downloadLinks, formatSize, getFileType } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";
import { FileType } from "@/types";

interface FileTreeProps {
    nodes: DebridNode[];
    fileId: string;
}

interface FlatNode {
    node: DebridNode;
    depth: number;
    path: string;
    isExpanded: boolean;
}

/** The rows on show, in order */
function flattenNodes(
    nodes: DebridNode[],
    expandedPaths: Set<string>,
    depth = 0,
    parentPath = "",
    flat: FlatNode[] = []
): FlatNode[] {
    const taken = new Set<string>();

    for (const node of nodes) {
        // By name, not position, so folders stay open when the order changes. Same-named folders can be siblings.
        let path = `${parentPath}/${node.name}`;
        while (taken.has(path)) path += "'";
        taken.add(path);

        const isExpanded = node.children.length > 0 && expandedPaths.has(path);
        flat.push({ node, depth, path, isExpanded });
        if (isExpanded) flattenNodes(node.children, expandedPaths, depth + 1, path, flat);
    }

    return flat;
}

const FileActionButton = memo(function FileActionButton({
    node,
    action,
}: {
    node: DebridFileNode;
    action: "copy" | "download" | "play";
}) {
    const { client, currentAccount } = useAuthGuaranteed();
    const [isLoading, setIsLoading] = useState(false);

    const runAction = (link: DebridLinkInfo) => {
        if (action === "play") {
            openInPlayer({ url: link.link, fileName: link.name });
        } else if (action === "download") {
            downloadLinks([link]);
        } else {
            return copyLinksToClipboard([link]);
        }
    };

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsLoading(true);
        fetchDownloadLink(node, client, currentAccount.id)
            .then(runAction)
            .catch((error: Error) => toast.error(`Couldn’t get the link: ${error.message}`))
            .finally(() => setIsLoading(false));
    };

    return (
        <Button
            variant="ghost"
            size="icon"
            data-row-open={action === "play" || undefined}
            aria-label={`${action === "copy" ? "Copy link to" : action === "download" ? "Download" : "Play"} ${node.name}`}
            className="h-9 w-7 text-muted-foreground md:size-7"
            onClick={handleClick}
            disabled={isLoading || !node.id}>
            {isLoading ? (
                <Spinner />
            ) : action === "copy" ? (
                <CopyIcon />
            ) : action === "download" ? (
                <DownloadSimpleIcon weight="bold" />
            ) : (
                <PlayCircleIcon />
            )}
        </Button>
    );
});

function FileActions({ node, allFileNodes }: { node: DebridFileNode; allFileNodes: DebridFileNode[] }) {
    const mediaPlayer = useSettingsStore((state) => state.get("mediaPlayer"));
    const fileType = getFileType(node.name);
    const isVideo = fileType === FileType.VIDEO;
    const canPreview =
        fileType === FileType.IMAGE || fileType === FileType.TEXT || (isVideo && mediaPlayer === MediaPlayer.BROWSER);

    return (
        <div className="-mr-1.5 flex shrink-0">
            {canPreview ? (
                <PreviewButton node={node} allNodes={allFileNodes} />
            ) : (
                isVideo && <FileActionButton node={node} action="play" />
            )}
            <FileActionButton node={node} action="copy" />
            <FileActionButton node={node} action="download" />
        </div>
    );
}

interface TreeNodeProps extends FlatNode {
    fileId: string;
    isMobile: boolean;
    onToggleExpand: (path: string) => void;
    allFileNodes: DebridFileNode[];
}

const TreeNode = memo(function TreeNode({
    node,
    depth,
    path,
    isExpanded,
    fileId,
    isMobile,
    onToggleExpand,
    allFileNodes,
}: TreeNodeProps) {
    const hasChildren = node.children.length > 0;
    const [tooltipOpen, setTooltipOpen] = useState(false);

    const nodeIds = useMemo(() => collectFileNodes(node).map(({ id }) => id), [node]);
    const selection = useNodeSelectionState(fileId, nodeIds);
    const isSelected = selection === true;
    const isIndeterminate = selection === "indeterminate";

    const toggleSelected = () =>
        useSelectionStore.getState().selectNodes(
            fileId,
            nodeIds,
            !isSelected,
            allFileNodes.map(({ id }) => id)
        );

    const touchSelect = useTouchSelect(toggleSelected);

    const isFile = node.type === "file";

    return (
        // biome-ignore lint/a11y/useKeyWithClickEvents: the expand button and Checkbox are the keyboard targets
        // biome-ignore lint/a11y/noStaticElementInteractions: row click is a mouse convenience; the expand button and Checkbox are the keyboard targets
        <div
            data-row={depth + 1}
            className={cn(
                "relative flex h-9 items-center gap-2 rounded-sm md:h-8 transition-colors duration-200 hover:bg-fill has-focus-visible:bg-fill",
                "text-[13px]/4 mobile-touch:select-none md:text-[15px]/5",
                hasChildren && "cursor-pointer",
                isIndeterminate && "mobile-touch:bg-brand/5",
                isSelected && "mobile-touch:bg-brand/10"
            )}
            style={{ paddingLeft: `${depth * 12 + 6}px` }}
            onClick={() => hasChildren && onToggleExpand(path)}
            {...touchSelect}>
            {hasChildren && (
                <Button
                    variant="ghost"
                    size="icon-xs"
                    data-tap-through
                    data-row-open
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? "Collapse" : "Expand"} ${node.name}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleExpand(path);
                    }}
                    // 44px wide to the finger; the row sets the height
                    className="relative -mx-1 mobile-touch:after:absolute mobile-touch:after:-inset-x-2.5 mobile-touch:after:-inset-y-1">
                    <CaretRightIcon
                        weight="bold"
                        className={cn(
                            "size-4 text-muted-foreground transition-transform duration-200",
                            isExpanded && "rotate-90"
                        )}
                    />
                </Button>
            )}

            <Checkbox
                checked={isSelected}
                indeterminate={isIndeterminate}
                onCheckedChange={toggleSelected}
                onClick={(e) => e.stopPropagation()}
                aria-label={`Select ${node.name}`}
                variant="brand"
                className="mobile-touch:not-focus:sr-only"
            />

            {/* On phones the size goes under the name, so the name gets the full width */}
            <div className="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:gap-2">
                <Tooltip open={tooltipOpen} onOpenChange={setTooltipOpen}>
                    <TooltipTrigger
                        delay={2000}
                        closeOnClick={false}
                        render={
                            // biome-ignore lint/a11y/useKeyWithClickEvents: the Checkbox is the keyboard target
                            // biome-ignore lint/a11y/noStaticElementInteractions: span toggles tooltip on mobile or selection on desktop; activation is handled by parent Checkbox keyboard path
                            <span
                                className="cursor-pointer truncate md:flex-1"
                                onClick={(e) => {
                                    if (isFile) {
                                        e.stopPropagation();
                                        if (isMobile) {
                                            setTooltipOpen(!tooltipOpen);
                                        } else {
                                            toggleSelected();
                                        }
                                    }
                                }}>
                                <Highlight>{node.name}</Highlight>
                            </span>
                        }
                    />
                    <TooltipContent className="max-sm:max-w-[calc(100vw-2rem)] wrap-anywhere">
                        <p>{node.name}</p>
                    </TooltipContent>
                </Tooltip>
                <span className="shrink-0 text-[11px]/3.5 text-muted-foreground tabular-nums md:text-[13px]/4">
                    {node.type === "file"
                        ? formatSize(node.size)
                        : `${node.children.length} ${node.children.length === 1 ? "item" : "items"}`}
                </span>
            </div>

            {isFile && <FileActions node={node} allFileNodes={allFileNodes} />}
        </div>
    );
});

type TreeRowProps = Omit<TreeNodeProps, keyof FlatNode> & { flatNodes: FlatNode[] };

function TreeRow({ index, style, ariaAttributes, flatNodes, ...nodeProps }: RowComponentProps<TreeRowProps>) {
    return (
        // Overlay scrollbars take no space of their own and would cover the buttons; touch devices show none
        <div style={style} {...ariaAttributes} className="px-1.5 pointer-fine:pr-4.5 md:px-2.5 md:pointer-fine:pr-5.5">
            <TreeNode {...flatNodes[index]} {...nodeProps} />
        </div>
    );
}

const VIRTUALIZATION_THRESHOLD = 100; // Use virtualization above this many files

export function FileTree({ nodes, fileId }: FileTreeProps) {
    const isMobile = useIsMobile();
    // A folder that is the only top-level item starts open
    const [expandedPaths, setExpandedPaths] = useState(() => new Set(nodes.length === 1 ? [`/${nodes[0].name}`] : []));

    const flatNodes = useMemo(() => flattenNodes(nodes, expandedPaths), [nodes, expandedPaths]);
    const allFileNodes = useMemo(() => collectFileNodes(nodes), [nodes]);

    const toggleExpanded = useCallback((path: string) => {
        setExpandedPaths((prev) => {
            const next = new Set(prev);
            if (!next.delete(path)) next.add(path);
            return next;
        });
    }, []);

    const nodeProps = { fileId, isMobile, onToggleExpand: toggleExpanded, allFileNodes };

    if (allFileNodes.length <= VIRTUALIZATION_THRESHOLD) {
        return (
            <div className="flex flex-col px-1.5 py-1 md:px-2.5">
                {flatNodes.map((flatNode) => (
                    <TreeNode key={flatNode.path} {...flatNode} {...nodeProps} />
                ))}
            </div>
        );
    }

    const itemSize = isMobile ? 36 : 32; // the row's h-9 md:h-8

    return (
        <div className="py-1">
            <List
                style={{ height: Math.min(flatNodes.length * itemSize, 600) }}
                rowCount={flatNodes.length}
                rowHeight={itemSize}
                rowComponent={TreeRow}
                rowProps={{ flatNodes, ...nodeProps }}
                overscanCount={10}
                className="outline-none!"
            />
        </div>
    );
}
