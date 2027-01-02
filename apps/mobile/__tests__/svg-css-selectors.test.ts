import { parse } from 'react-native-svg';
import { inlineStyles } from 'react-native-svg/css';

test('SVG styles match descendants, attributes, and sibling selectors', () => {
  let rectangleStyles;
  parse(
    `<svg>
      <style>
        g > rect.marked { fill: red; }
        rect.marked + rect[id="control"] { stroke: blue; }
      </style>
      <g>
        <rect class="marked" />
        <rect id="control" />
        <rect />
      </g>
    </svg>`,
    (document) => {
      const styled = inlineStyles(document);
      const group = styled.children.find(
        (child) => typeof child !== 'string' && child.tag === 'g',
      );
      if (group && typeof group !== 'string') {
        rectangleStyles = group.children
          .filter((child) => typeof child !== 'string' && child.tag === 'rect')
          .map((child) => (typeof child === 'string' ? undefined : child.style));
      }
      return styled;
    },
  );

  expect(rectangleStyles).toEqual([
    { fill: 'red' },
    { stroke: 'blue' },
    undefined,
  ]);
});
