import { findVar } from '@decky/ui';
import { ComponentType, FC, useEffect, useState } from 'react';

import safeFakeRender from '../utils/safeFakeRender';

type AdaptiveNavGlyphProps = {
  button: number;
  bAllowKeyboard?: boolean;
  bKnockout?: boolean;
  className?: string;
};

const findAdaptiveNavGlyph = () => {
  // The home button renderer wraps the glyph component, test render it to get the glyph's type.
  const HomeButtonGlyph = findVar((v) => {
    if (typeof v !== 'function') return false;

    const src = v.toString();

    return ['.HomeMenu', 'button:', 'className:', '.className'].every((str) => src.includes(str));
  }) as ((props: any) => any) | undefined;
  if (!HomeButtonGlyph) return undefined;

  try {
    return safeFakeRender(() => HomeButtonGlyph({})?.type) as ComponentType<AdaptiveNavGlyphProps> | undefined;
  } catch {
    return undefined;
  }
};

// null means not looked up yet, undefined means not found
let Glyph: ComponentType<AdaptiveNavGlyphProps> | undefined | null = null;

/**
 * Looks up Steam's glyph component. Must run outside of a React render,
 * it's called once Steam is idle after startup so the module scan doesn't slow down boot.
 */
export const resolveAdaptiveNavGlyph = () => {
  if (Glyph === null) Glyph = findAdaptiveNavGlyph();
  return Glyph;
};

const AdaptiveNavGlyph: FC<AdaptiveNavGlyphProps> = (props) => {
  // Tracked per instance: several glyphs can mount before the lookup ran, and each one
  // must re-render once it is resolved, not only the first.
  const [resolved, setResolved] = useState(Glyph !== null);

  useEffect(() => {
    // Opened before the idle lookup ran, effects run outside of render so it's safe to look it up here
    if (resolved) return;
    resolveAdaptiveNavGlyph();
    setResolved(true);
  }, [resolved]);

  return Glyph ? <Glyph {...props} /> : null;
};

export default AdaptiveNavGlyph;
