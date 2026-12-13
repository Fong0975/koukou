import { AXIS_TICK } from "./chartTheme";

interface MonthTickProps {
  /** Position of the tick, supplied by the chart. */
  x?: number;
  y?: number;
  /** The tick's data, supplied by the chart; its value is the month, 1 to 12. */
  payload?: { value: number };
}

/**
 * Month label under a bar of the yearly chart, e.g. "5 月". Narrow screens show the number alone, since twelve
 * full labels would overlap.
 *
 * @param props.x - Horizontal center of the label.
 * @param props.y - Top of the label.
 * @param props.payload - The month.
 */
export function MonthTick({ x, y, payload }: MonthTickProps) {
  return (
    <text x={x} y={y} dy="0.71em" textAnchor="middle" {...AXIS_TICK}>
      {payload?.value}
      <tspan className="max-sm:hidden"> 月</tspan>
    </text>
  );
}
