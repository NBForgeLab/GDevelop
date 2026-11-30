import * as React from 'react';
import { VariableSizeList, areEqual, type Align } from 'react-window';
import { useIsDragging } from '../../UI/DragAndDrop/UseIsDragging';
import classNames from 'classnames';
import { AutoSizer } from 'react-virtualized';
import type { ProjectScopedContainersAccessor } from '../../InstructionOrExpression/EventsScope';

const gd: libGDevelop = global.gd;

// -- Types --

// A node displayed by the SortableTree. Almost always represents an
// event, except for the buttons at the bottom of the sheet and the tutorial.
export type SortableTreeNode = {
  title: (node: { node: SortableTreeNode }) => React.ReactNode;
  children: Array<SortableTreeNode>;
  expanded: boolean;
  eventsList: gdEventsList;
  event: gdBaseEvent | null | undefined;
  depth: number;
  disabled: boolean;
  indexInList: number;
  rowIndex: number;
  nodePath: Array<number>;
  relativeNodePath: Array<number>;
  projectScopedContainersAccessor: ProjectScopedContainersAccessor;
  key: number | string;
  isValidElseEvent: boolean;
  isDisabledEvent: boolean;
  isNonExecutableEvent: boolean;
  fixedHeight?: number | null;
};

type FlatDataEntry = {
  node: SortableTreeNode;
  path: Array<number | string>;
  lowerSiblingCounts: Array<number>;
  treeIndex: number;
};

type RowItemData = {
  flatData: Array<FlatDataEntry>;
  matchIndexSet: Set<number>;
  matchIndexes: Array<number>;
  onVisibilityToggle: (arg0: { node: SortableTreeNode }) => void;
  scaffoldBlockPxWidth: number;
  searchFocusOffset: number | null | undefined;
  searchFocusedEvent: gdBaseEvent | null | undefined;
};

type Props = {
  treeData: Array<SortableTreeNode>;
  scaffoldBlockPxWidth: number;
  onVisibilityToggle: (arg0: { node: SortableTreeNode }) => void;
  rowHeight: (arg0: { node: SortableTreeNode | null | undefined }) => number;
  searchMethod?: (arg0: {
    node: SortableTreeNode;
    searchQuery: Array<gdBaseEvent> | null | undefined;
    path: Array<number | string>;
    treeIndex: number;
  }) => boolean;
  searchQuery?: Array<gdBaseEvent> | null;
  searchFocusOffset?: number | null;
  searchFocusedEvent?: gdBaseEvent | null;
  className?: string;
  eventsSheetWidth?: number;
  reactVirtualizedListProps?: {
    ref?: (list: {
      scrollToRow: (row: number) => void;
      recomputeRowHeights: () => void;
      container: HTMLDivElement | null | undefined;
    }) => void;
    onScroll?: (event: {
      scrollTop: number;
      scrollHeight: number;
      clientHeight: number;
    }) => void;
    scrollToAlignment?: Align;
  };
};

type VariableSizeListInstance = VariableSizeList<RowItemData>;

// -- Tree walk utilities --

const defaultGetNodeKey = ({ treeIndex }: { treeIndex: number }) => treeIndex;

/**
 * Recursively walk visible tree nodes in display order, calling `callback`
 * for each. Returns the last treeIndex visited, or `false` if the callback
 * signalled early exit.
 */
const walkNodes = (
  nodes: Array<SortableTreeNode>,
  callback: (entry: FlatDataEntry) => void | false,
  getNodeKey: (arg0: { treeIndex: number }) => number | string,
  ignoreCollapsed: boolean,
  startIndex: number,
  parentPath: Array<number | string>,
  parentLowerSiblingCounts: Array<number>
): number | false => {
  let currentIndex = startIndex;
  const count = nodes.length;

  for (let i = 0; i < count; i++) {
    currentIndex++;
    const node = nodes[i];
    const path = [...parentPath, getNodeKey({ treeIndex: currentIndex })];
    const lowerSiblingCounts = [...parentLowerSiblingCounts, count - i - 1];

    const result = callback({
      node,
      path,
      lowerSiblingCounts,
      treeIndex: currentIndex,
    });
    if (result === false) return false;

    if (node.children.length > 0 && (!ignoreCollapsed || node.expanded)) {
      const nextIndex = walkNodes(
        node.children,
        callback,
        getNodeKey,
        ignoreCollapsed,
        currentIndex,
        path,
        lowerSiblingCounts
      );
      if (nextIndex === false) return false;
      currentIndex = nextIndex;
    }
  }

  return currentIndex;
};

export const getFlatDataFromTree = ({
  treeData,
  getNodeKey,
  ignoreCollapsed = true,
}: {
  treeData: Array<SortableTreeNode>;
  getNodeKey: (arg0: { treeIndex: number }) => number | string;
  ignoreCollapsed?: boolean;
}): Array<FlatDataEntry> => {
  if (!treeData || treeData.length < 1) return [];

  const flattened: Array<FlatDataEntry> = [];
  walkNodes(
    treeData,
    (entry) => {
      flattened.push(entry);
    },
    getNodeKey,
    ignoreCollapsed,
    -1,
    [],
    []
  );
  return flattened;
};

export const getNodeAtPath = ({
  treeData,
  path,
  getNodeKey,
  ignoreCollapsed = true,
}: {
  treeData: Array<SortableTreeNode>;
  path: ReadonlyArray<number | string>;
  getNodeKey: (arg0: { treeIndex: number }) => number | string;
  ignoreCollapsed?: boolean;
}):
  | {
      node: SortableTreeNode;
      treeIndex: number;
    }
  | null
  | undefined => {
  let foundNodeInfo = null;
  walkNodes(
    treeData,
    (entry) => {
      if (
        entry.path.length === path.length &&
        entry.path.every((value, idx) => value === path[idx])
      ) {
        foundNodeInfo = { node: entry.node, treeIndex: entry.treeIndex };
        return false;
      }
      return undefined;
    },
    getNodeKey,
    ignoreCollapsed,
    -1,
    [],
    []
  );
  return foundNodeInfo;
};

// -- Search --

const getSearchMatches = ({
  flatData,
  searchMethod,
  searchQuery,
}: {
  flatData: Array<FlatDataEntry>;
  searchMethod?: (arg0: {
    node: SortableTreeNode;
    searchQuery: Array<gdBaseEvent> | null | undefined;
    path: Array<number | string>;
    treeIndex: number;
  }) => boolean;
  searchQuery?: Array<gdBaseEvent> | null;
}) => {
  if (!searchMethod || !searchQuery) {
    return { matchIndexes: [], matchIndexSet: new Set<number>() };
  }

  const matchIndexes: Array<number> = [];
  flatData.forEach((entry, index) => {
    if (
      searchMethod({
        node: entry.node,
        searchQuery,
        path: entry.path,
        treeIndex: entry.treeIndex,
      })
    ) {
      matchIndexes.push(index);
    }
  });

  return { matchIndexes, matchIndexSet: new Set(matchIndexes) };
};

// -- Row component --

/**
 * Stable row component for react-window. Defined outside SortableEventsTree
 * so its reference never changes, preventing react-window from
 * unmounting/remounting all visible rows on every render.
 * Changing data is received via `data` (react-window's itemData pattern).
 */
const TreeRow = ({
  index,
  style,
  data,
}: {
  index: number;
  style: React.CSSProperties;
  data: RowItemData;
}) => {
  const {
    flatData,
    matchIndexSet,
    onVisibilityToggle,
    scaffoldBlockPxWidth,
    searchFocusedEvent,
  } = data;

  const entry = flatData[index];
  if (!entry) return null;

  const { node, lowerSiblingCounts } = entry;
  const depth = lowerSiblingCounts.length;
  const isSearchMatch = matchIndexSet.has(index);
  const isSearchFocus =
    searchFocusedEvent &&
    node.event &&
    gd.compare(node.event, searchFocusedEvent);

  const scaffold = lowerSiblingCounts.map((lowerSiblingCount, i) => {
    const isNodeDepth = i === depth - 1;

    // Some nodes are not linked to the "parent" node by a horizontal branch connector.
    const drawHorizontal =
      !(node.isValidElseEvent && isNodeDepth) &&
      !((node.isDisabledEvent || node.isNonExecutableEvent) && isNodeDepth) &&
      !(
        node.key === 'bottom-buttons' || node.key === 'eventstree-tutorial-node'
      );

    let lineClass = '';
    if (lowerSiblingCount > 0) {
      if (index === 0) {
        lineClass = drawHorizontal
          ? 'rst__lineHalfHorizontalRight rst__lineHalfVerticalBottom'
          : 'rst__lineHalfVerticalBottom';
      } else if (isNodeDepth) {
        lineClass = drawHorizontal
          ? 'rst__lineHalfHorizontalRight rst__lineFullVertical'
          : 'rst__lineFullVertical';
      } else {
        lineClass = 'rst__lineFullVertical';
      }
    } else if (index === 0) {
      lineClass = drawHorizontal ? 'rst__lineHalfHorizontalRight' : '';
    } else if (isNodeDepth) {
      lineClass = drawHorizontal
        ? 'rst__lineHalfVerticalTop rst__lineHalfHorizontalRight'
        : 'rst__lineHalfVerticalTop';
    }

    return (
      <div
        key={`scaffold-${i}`}
        style={{ width: scaffoldBlockPxWidth }}
        className={classNames('rst__lineBlock', lineClass)}
      />
    );
  });

  const hasChildren = node.children.length > 0;

  return (
    <div style={style} className="rst__node">
      {scaffold}
      <div
        className="rst__nodeContent"
        style={{ left: scaffoldBlockPxWidth * depth }}
      >
        {hasChildren && (
          <div>
            <button
              type="button"
              aria-label={node.expanded ? 'Collapse' : 'Expand'}
              className={
                node.expanded ? 'rst__collapseButton' : 'rst__expandButton'
              }
              style={{ left: -0.5 * scaffoldBlockPxWidth }}
              onClick={() => onVisibilityToggle({ node })}
            />
            {node.expanded && (
              <div
                style={{ width: scaffoldBlockPxWidth }}
                className="rst__lineChildren"
              />
            )}
          </div>
        )}
        <div className="rst__rowWrapper">
          <div
            className={classNames(
              'rst__row',
              isSearchMatch && 'rst__rowSearchMatch',
              isSearchFocus && 'rst__rowSearchFocus'
            )}
          >
            <div className="rst__rowContents">
              <div className="rst__rowLabel">
                <span className="rst__rowTitle">{node.title({ node })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Rows only re-render when their data changes, not on every scroll.
const MemoizedTreeRow = React.memo<{
  index: number;
  style: React.CSSProperties;
  data: RowItemData;
}>(TreeRow, areEqual);

// -- Main component --

const SortableEventsTree = ({
  treeData,
  scaffoldBlockPxWidth,
  onVisibilityToggle,
  rowHeight,
  searchMethod,
  searchQuery,
  searchFocusOffset,
  searchFocusedEvent,
  className,
  eventsSheetWidth,
  reactVirtualizedListProps,
}: Props): React.ReactElement => {
  const listRef = React.useRef<VariableSizeListInstance | null>(null);
  const outerRef = React.useRef<HTMLDivElement | null>(null);
  const alignment =
    (reactVirtualizedListProps &&
      reactVirtualizedListProps.scrollToAlignment) ||
    'auto';

  const flatData = React.useMemo(
    () =>
      getFlatDataFromTree({
        treeData,
        getNodeKey: defaultGetNodeKey,
        ignoreCollapsed: true,
      }),
    [treeData]
  );

  const { matchIndexes, matchIndexSet } = React.useMemo(
    () => getSearchMatches({ flatData, searchMethod, searchQuery }),
    [flatData, searchMethod, searchQuery]
  );

  React.useLayoutEffect(() => {
    if (!reactVirtualizedListProps || !reactVirtualizedListProps.ref) return;
    reactVirtualizedListProps.ref({
      scrollToRow: (row: number) => {
        if (listRef.current) {
          listRef.current.scrollToItem(row, alignment);
        }
      },
      recomputeRowHeights: () => {
        if (listRef.current) {
          listRef.current.resetAfterIndex(0, true);
        }
      },
      container: outerRef.current,
    });
  }, [alignment, reactVirtualizedListProps, flatData.length]);

  const itemSize = React.useCallback(
    (index: number) => {
      const entry = flatData[index];
      return Math.max(1, rowHeight({ node: entry ? entry.node : null }));
    },
    [flatData, rowHeight]
  );

  const handleScroll = React.useCallback(
    ({ scrollOffset }: { scrollOffset: number }) => {
      if (
        reactVirtualizedListProps &&
        reactVirtualizedListProps.onScroll &&
        outerRef.current
      ) {
        reactVirtualizedListProps.onScroll({
          scrollTop: scrollOffset,
          clientHeight: outerRef.current.clientHeight,
          scrollHeight: outerRef.current.scrollHeight,
        });
      }
    },
    [reactVirtualizedListProps]
  );

  const itemData: RowItemData = React.useMemo(
    () => ({
      flatData,
      matchIndexSet,
      matchIndexes,
      onVisibilityToggle,
      scaffoldBlockPxWidth,
      searchFocusOffset,
      searchFocusedEvent,
    }),
    [
      flatData,
      matchIndexSet,
      matchIndexes,
      onVisibilityToggle,
      scaffoldBlockPxWidth,
      searchFocusOffset,
      searchFocusedEvent,
    ]
  );

  const isDragging = useIsDragging();
  const isDraggingRef = React.useRef(false);
  isDraggingRef.current = isDragging;
  // react-window disables pointer events while scrolling: the drop targets of
  // the rows must stay active while the sheet auto scrolls during a drag.
  // Stable component (rows would be unmounted otherwise) reading a ref.
  const listInnerElementType = React.useMemo(
    () =>
      React.forwardRef<
        HTMLDivElement,
        {
          style: React.CSSProperties;
        }
      >(({ style, ...otherProps }, ref) => (
        <div
          ref={ref}
          style={{
            ...style,
            pointerEvents: isDraggingRef.current
              ? undefined
              : style.pointerEvents,
          }}
          {...otherProps}
        />
      )),
    []
  );

  const itemKey = React.useCallback((index: number, data: RowItemData) => {
    const entry = data.flatData[index];
    return entry ? String(entry.node.key) : String(index);
  }, []);

  return (
    <div className={className}>
      <AutoSizer defaultWidth={eventsSheetWidth || 0}>
        {({ width, height }: { width: number; height: number }) => (
          <VariableSizeList
            ref={listRef}
            outerRef={outerRef}
            className="rst__virtualScrollOverride"
            height={height}
            width={width}
            itemCount={flatData.length}
            itemSize={itemSize}
            itemData={itemData}
            itemKey={itemKey}
            onScroll={handleScroll}
            overscanCount={10}
            innerElementType={listInnerElementType}
          >
            {MemoizedTreeRow}
          </VariableSizeList>
        )}
      </AutoSizer>
    </div>
  );
};

export default SortableEventsTree;
