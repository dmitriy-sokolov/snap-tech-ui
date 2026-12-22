export const clampSize = (value: number, min: number, max: number): number => {
  let result = value;
  if (result < min) {
    result = min;
  }
  if (result > max) {
    result = max;
  }
  return result;
};

export const applyPairResize = (
  leading: number,
  trailing: number,
  delta: number,
  leadingMin: number,
  leadingMax: number,
  trailingMin: number,
  trailingMax: number
): { leading: number; trailing: number } => {
  let nextLeading = leading + delta;
  let nextTrailing = trailing - delta;

  nextLeading = clampSize(nextLeading, leadingMin, leadingMax);
  nextTrailing = clampSize(nextTrailing, trailingMin, trailingMax);

  const appliedDelta = nextLeading - leading;
  if (appliedDelta !== delta) {
    nextTrailing = trailing - appliedDelta;
    nextTrailing = clampSize(nextTrailing, trailingMin, trailingMax);
  }

  return { leading: nextLeading, trailing: nextTrailing };
};
