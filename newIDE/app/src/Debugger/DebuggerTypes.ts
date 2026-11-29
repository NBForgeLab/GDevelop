export type DebuggerJsonPrimitive = string | number | boolean | null;

export type DebuggerJsonObject = {
  [key: string]: DebuggerJsonValue;
};

export type DebuggerJsonValue =
  DebuggerJsonPrimitive | DebuggerJsonObject | Array<DebuggerJsonValue>;

export type GameData = DebuggerJsonValue | undefined;

export type EditFunction = (path: Array<string>, newValue: unknown) => boolean;

export type CallFunction = (
  path: Array<string>,
  args: Array<unknown>
) => boolean;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isDebuggerJsonObject = (
  value: unknown
): value is DebuggerJsonObject => isRecord(value);
