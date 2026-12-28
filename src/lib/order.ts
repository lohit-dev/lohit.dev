import type { CSSProperties } from 'react';

// The place of a block in the page's opening sequence.
export const order = (i: number) => ({ '--i': i }) as CSSProperties;
