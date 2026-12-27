"use client";

import { CaretRightIcon, CopyIcon, DownloadSimpleIcon, PlayCircleIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { memo, useCallback, useMemo, useState } from "react";
import { List, type RowComponentProps } from "react-window";
import { toast } from "sonner";
import { EXPLORER_CHECKBOX } from "@/components/explorer-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useFileSelectedNodes, useSelectionStore } from "@/features/files/stores/selection";
import { collectFileNodes, collectNodeIds } from "@/features/files/utils/file";
import { PreviewButton } from "@/features/preview/components/preview-button";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTouchSelect } from "@/hooks/use-touch-select";
import type { DebridFileNode, DebridLinkInfo, DebridNode } from "@/lib/debrid/types";
import { openInPlayer } from "@/lib/media/player";
import { debridRetry } from "@/lib/query-client";
import { MediaPlayer } from "@/lib/schemas";
import { cn, copyLinksToClipboard, downloadLinks, formatSize, getFileType } from "@/lib/utils";
import { getDownloadLinkCacheKey } from "@/lib/utils/cache-keys";
import { useSettingsStore } from "@/stores/settings";
import { FileType } from "@/types";

interface FileTreeProps {
    nodes: DebridNode[];
    fileId: string;
}

interface FlatNode {
    node: DebridNode;
    depth: number;
    hasChildren: boolean;
    path: string;
}

function flattenNodes(nodes: DebridNode[], expandedPaths: Set<string>, depth = 0, parentPath = ""): FlatNode[] {
    const flat: FlatNode[] = [];

    // Keyed by parent path + index: folders have no id, so same-named siblings collided
    nodes.forEach((node, index) => {
        const path = `${parentPath}/${index}-${node.name}`;
        flat.push({
            node,
            depth,
            hasChildren: node.type === "folder" && node.children.length > 0,
            path,
        });

        if (node.type === "folder" && node.children.length > 0 && expandedPaths.has(path)) {
            flat.push(...flattenNodes(node.children, expandedPaths, depth + 1, path));
        }
    });

    return flat;
}

function countTotalNodes(nodes: DebridNode[]): number {
    let count = 0;
    const stack = [...nodes];

    while (stack.length > 0) {
        const node = stack.pop()!;
        count++;
        if (node.children) {
            stack.push(...node.children);
        }
    }

    return count;
}

const FileActionButton = memo(function FileActionButton({
    node,
    action,
}: {
    node: DebridFileNode;
    action: "copy" | "download" | "play";
}) {
    const { client, currentAccount } = useAuthGuaranteed();
    const [isButtonLoading, setIsButtonLoading] = useState(false);
    const downloadLinkMaxAge = useSettingsStore((state) => state.get("downloadLinkMaxAge"));

    const { data: linkInfo, refetch } = useQuery({
        queryKey: getDownloadLinkCacheKey(currentAccount.id, node.id, false),
        queryFn: () => client.getDownloadLink({ fileNode: node }),
        retry: debridRetry(),
        enabled: false,
        gcTime: downloadLinkMaxAge,
    });

    const handleAction = async (linkInfo: DebridLinkInfo) => {
        if (!linkInfo) return;

        switch (action) {
            case "play":
                openInPlayer({ url: linkInfo.link, fileName: linkInfo.name });
                break;
            case "download":
                downloadLinks([linkInfo]);
                break;
            case "copy":
                copyLinksToClipboard([linkInfo]);
                toast.success("Links copied to clipboard");
                break;
        }
    };

    const handleClick = async (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!linkInfo) {
            setIsButtonLoading(true);
            try {
                const result = await refetch();
                if (!result.data) return;
                await handleAction(result.data);
            } finally {
                setIsButtonLoading(false);
            }
            return;
        }

        await handleAction(linkInfo);
    };

    return (
        <Button
            variant="ghost"
            size="icon"
            aria-label={`${action === "copy" ? "Copy link to" : action === "download" ? "Download" : "Play"} ${node.name}`}
            className="h-9 w-7 text-muted-foreground md:size-7"
            onClick={handleClick}
            disabled={isButtonLoading || !node.id}>
            {isButtonLoading ? (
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

interface VirtualizedNodeProps {
    flatNode: FlatNode;
    fileId: string;
    expandedPaths: Set<string>;
    onToggleExpand: (path: string) => void;
    allFileNodes: DebridFileNode[];
    allNodes: DebridNode[];
}

const VirtualizedNode = memo(function VirtualizedNode({
    flatNode,
    fileId,
    expandedPaths,
    onToggleExpand,
    allFileNodes,
    allNodes,
}: VirtualizedNodeProps) {
    const { node, depth, hasChildren, path } = flatNode;
    const isExpanded = expandedPaths.has(path);
    const isMobile = useIsMobile();
    const [tooltipOpen, setTooltipOpen] = useState(false);
    const mediaPlayer = useSettingsStore((state) => state.get("mediaPlayer"));

    const selectedFiles = useFileSelectedNodes(fileId);
    const updateNodeSelection = useSelectionStore((state) => state.updateNodeSelection);

    const allFileIds = useMemo(() => collectNodeIds(node), [node]);
    const isSelected = allFileIds.length > 0 && allFileIds.every((id) => selectedFiles.has(id));
    const isIndeterminate = !isSelected && allFileIds.some((id) => selectedFiles.has(id));

    const handleCheckboxChange = useCallback(
        (checked: boolean) => {
            const newSelection = new Set<string>(selectedFiles);
            if (checked) {
                for (const id of allFileIds) newSelection.add(id);
            } else {
                for (const id of allFileIds) newSelection.delete(id);
            }
            updateNodeSelection(fileId, newSelection, allNodes);
        },
        [allFileIds, selectedFiles, updateNodeSelection, fileId, allNodes]
    );

    const touchSelect = useTouchSelect(() => handleCheckboxChange(!isSelected));

    const isFile = node.type === "file";
    const fileType = isFile ? getFileType(node.name) : null;
    const canPreview = fileType === FileType.IMAGE || fileType === FileType.TEXT;
    const isVideoWithBrowserPlayer = fileType === FileType.VIDEO && mediaPlayer === MediaPlayer.BROWSER;

    return (
        // biome-ignore lint/a11y/noStaticElementInteractions: row click is a mouse convenience; the expand button and Checkbox are the keyboard targets
        <div
            className={cn(
                "relative flex h-9 items-center gap-2 rounded-sm md:h-8 transition-colors duration-200 hover:bg-foreground/5",
                "text-[13px]/4 mobile-touch:select-none md:text-sm",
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
                onCheckedChange={handleCheckboxChange}
                onClick={(e) => e.stopPropagation()}
                aria-label={`Select ${node.name}`}
                className={cn(EXPLORER_CHECKBOX, "mobile-touch:not-focus:sr-only")}
            />

            {/* On phones the size goes under the name, so the name gets the full width */}
            <div className="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:gap-2">
                <Tooltip open={tooltipOpen} onOpenChange={setTooltipOpen}>
                    <TooltipTrigger
                        delay={2000}
                        closeOnClick={false}
                        render={
                            // biome-ignore lint/a11y/noStaticElementInteractions: span toggles tooltip on mobile or selection on desktop; activation is handled by parent Checkbox keyboard path
                            <span
                                className="cursor-pointer truncate md:flex-1"
                                onClick={(e) => {
                                    if (isFile) {
                                        e.stopPropagation();
                                        if (isMobile) {
                                            setTooltipOpen(!tooltipOpen);
                                        } else {
                                            handleCheckboxChange(!isSelected);
                                        }
                                    }
                                }}>
                                {node.name}
                            </span>
                        }
                    />
                    <TooltipContent className="max-sm:max-w-[calc(100vw-2rem)] wrap-anywhere">
                        <p>{node.name}</p>
                    </TooltipContent>
                </Tooltip>
                <span className="shrink-0 text-[11px]/3.5 text-muted-foreground tabular-nums md:text-xs">
                    {node.type === "file" ? formatSize(node.size) : `${node.children.length} items`}
                </span>
            </div>

            {isFile && (
                <div className="-mr-1.5 flex shrink-0">
                    {isVideoWithBrowserPlayer && <PreviewButton node={node} allNodes={allFileNodes} fileId={fileId} />}
                    {fileType === FileType.VIDEO && !isVideoWithBrowserPlayer && (
                        <FileActionButton node={node} action="play" />
                    )}
                    {canPreview && <PreviewButton node={node} allNodes={allFileNodes} fileId={fileId} />}
                    <FileActionButton node={node} action="copy" />
                    <FileActionButton node={node} action="download" />
                </div>
            )}
        </div>
    );
});

type TreeRowProps = Omit<VirtualizedNodeProps, "flatNode"> & { flatNodes: FlatNode[] };

function TreeRow({ index, style, ariaAttributes, flatNodes, ...nodeProps }: RowComponentProps<TreeRowProps>) {
    return (
        <div style={style} {...ariaAttributes} className="px-1.5">
            <VirtualizedNode flatNode={flatNodes[index]} {...nodeProps} />
        </div>
    );
}

const VIRTUALIZATION_THRESHOLD = 200; // Use virtualization above this many nodes

export function FileTree({ nodes, fileId }: FileTreeProps) {
    const isMobile = useIsMobile();
    const [expandedPaths, setExpandedPaths] = useState<Set<string>>(() => {
        // Auto-expand first folder if it's the only top-level item
        if (nodes.length === 1 && nodes[0].type === "folder") {
            return new Set([`/0-${nodes[0].name}`]);
        }
        return new Set();
    });

    // Count total nodes to decide if virtualization is needed
    const totalNodeCount = useMemo(() => countTotalNodes(nodes), [nodes]);
    const useVirtualization = totalNodeCount > VIRTUALIZATION_THRESHOLD;

    // Flatten nodes for virtualization
    const flatNodes = useMemo(() => {
        return flattenNodes(nodes, expandedPaths);
    }, [nodes, expandedPaths]);

    // Collect all file nodes for preview navigation
    const allFileNodes = useMemo(() => {
        return collectFileNodes(nodes);
    }, [nodes]);

    const toggleExpanded = useCallback((path: string) => {
        setExpandedPaths((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(path)) {
                newSet.delete(path);
            } else {
                newSet.add(path);
            }
            return newSet;
        });
    }, []);

    // Regular rendering for small trees
    if (!useVirtualization) {
        return (
            <div className="flex flex-col px-1.5 py-1">
                {flatNodes.map((flatNode, index) => (
                    <VirtualizedNode
                        key={flatNode.node.id || `${flatNode.path}-${index}`}
                        flatNode={flatNode}
                        fileId={fileId}
                        expandedPaths={expandedPaths}
                        onToggleExpand={toggleExpanded}
                        allFileNodes={allFileNodes}
                        allNodes={nodes}
                    />
                ))}
            </div>
        );
    }

    // Virtualized rendering with react-window for large trees
    const itemSize = isMobile ? 36 : 32; // the row's h-9 md:h-8
    const maxHeight = 600;
    const totalContentHeight = flatNodes.length * itemSize;
    const listHeight = Math.min(totalContentHeight, maxHeight);

    return (
        <div className="py-1">
            <List
                style={{ height: listHeight }}
                rowCount={flatNodes.length}
                rowHeight={itemSize}
                rowComponent={TreeRow}
                rowProps={{
                    flatNodes,
                    fileId,
                    expandedPaths,
                    onToggleExpand: toggleExpanded,
                    allFileNodes,
                    allNodes: nodes,
                }}
                overscanCount={10}
                className="outline-none!"
            />
        </div>
    );
}
