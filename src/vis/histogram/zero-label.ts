import type { G2Context } from '@antv/g2';

type LabelTransform = NonNullable<G2Context['views']>[number]['labelTransform'];
type Shape = Parameters<LabelTransform>[0][number];
type Box = { left: number; top: number; right: number; bottom: number };

export const ZERO_LABEL_INSET = 24;
const clearance = 3;

function bounds(shape: Shape): Box {
  const { min, max } = shape.getBounds();
  return { left: min[0], top: min[1], right: max[0], bottom: max[1] };
}

export function zeroLabelPosition(cap: Box, width: number, height: number, plot: Box, bins: Box[]) {
  const x = (cap.left + cap.right) / 2;
  const y = (cap.top + cap.bottom) / 2;
  const right = { left: cap.right + clearance, top: y - height / 2 };
  const left = { left: cap.left - clearance - width, top: right.top };
  const [first, second] = plot.right - x >= x - plot.left ? [right, left] : [left, right];
  const clampedX = Math.max(
    plot.left + clearance,
    Math.min(x - width / 2, plot.right - clearance - width),
  );
  const above = { left: clampedX, top: cap.top - clearance - height };
  const fits = ({ left, top }: { left: number; top: number }) =>
    left >= plot.left + clearance &&
    top >= plot.top &&
    left + width <= plot.right - clearance &&
    top + height <= plot.bottom - clearance &&
    bins.every(
      (bin) =>
        left + width + clearance <= bin.left ||
        left >= bin.right + clearance ||
        top + height + clearance <= bin.top ||
        top >= bin.bottom + clearance,
    );

  return (
    [first, second, above].find(fits) ?? {
      left: clampedX,
      top: plot.top - (ZERO_LABEL_INSET + height) / 2,
    }
  );
}

export function layoutZeroLabel(): LabelTransform {
  return (labels, { layout }) => {
    const {
      x = 0,
      y = 0,
      marginLeft = 0,
      marginTop = 0,
      paddingLeft = 0,
      paddingTop = 0,
      innerWidth = 0,
      innerHeight = 0,
      insetTop = 0,
    } = layout;
    const plotLeft = x + marginLeft + paddingLeft;
    const plotTop = y + marginTop + paddingTop;
    const plot = {
      left: plotLeft,
      top: plotTop + insetTop,
      right: plotLeft + innerWidth,
      bottom: plotTop + innerHeight,
    };
    for (const label of labels) {
      const cap = label.attr('dependentElement') as Shape | undefined;
      const view = cap?.parentNode?.parentNode;
      const text = label.getElementById('text') as Shape | null;
      if (!cap || !view || !text) continue;
      // Use painted rects so auto bins, explicit edges, and resize share the same layout.
      const bins = (view.querySelectorAll('.element') as (Shape & { markType?: string })[])
        .filter((element) => element.markType === 'rect')
        .map(bounds);
      const ink = bounds(text);
      const { left, top } = zeroLabelPosition(
        bounds(cap),
        ink.right - ink.left,
        ink.bottom - ink.top,
        plot,
        bins,
      );
      label.attr({
        x: Number(label.style.x) + (left - ink.left),
        y: Number(label.style.y) + (top - ink.top),
      });
    }
    return labels;
  };
}
