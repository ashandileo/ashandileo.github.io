export type Split = { lines: HTMLElement[]; words: HTMLElement[]; chars: HTMLElement[]; revert(): void };
export function splitText(
  element: Element,
  options: { type: ('lines' | 'words' | 'chars')[]; mask?: 'words' | 'lines' | { lines?: string } },
): Split;
