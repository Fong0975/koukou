interface SegmentedProgressProps {
  /** How many segments are filled. */
  value: number;
  /** How many segments there are. */
  total: number;
}

/**
 * A thin bar of equal segments showing how far along a count is. Decorative: the caller states the same
 * figures in text.
 *
 * @param props.value - The filled segments.
 * @param props.total - All segments.
 */
export function SegmentedProgress({ value, total }: SegmentedProgressProps) {
  return (
    <div aria-hidden className="flex gap-0.5">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={`h-1 flex-1 rounded-full ${index < value ? "bg-leaf-600" : "bg-line-strong"}`} />
      ))}
    </div>
  );
}
