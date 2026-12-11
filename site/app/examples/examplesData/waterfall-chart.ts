export const waterfallChartData = {
  id: 'waterfall-chart',
  name: 'Waterfall Chart',
  galleryDsl:
    'vis waterfall\ndata\n  - category Q1\n    value 120000000\n  - category Q2\n    value 569000000\n  - category Q3\n    value 231000000\n  - category Q4\n    value 185000000\n  - category Total\n    isTotal true\ntitle "Quarterly Revenue Waterfall"',
  galleryJson: {
    type: 'waterfall',
    data: [
      { category: 'Q1', value: 120000000 },
      { category: 'Q2', value: 569000000 },
      { category: 'Q3', value: 231000000 },
      { category: 'Q4', value: 185000000 },
      { category: 'Total', isTotal: true },
    ],
    title: 'Quarterly Revenue Waterfall',
  },
  description:
    'A waterfall chart visualizes the incremental changes from a starting value to an ending result, clearly breaking down positive and negative contributions. By showing an initial value, multiple increases and decreases, and a final total, it helps analyze the impact of each step on the overall result. It is commonly used in financial statements, budget comparisons, and phased metric breakdowns.',
  knowledge: {
    introduction:
      'A waterfall chart visualizes the incremental changes from a starting value to an ending result, clearly breaking down positive and negative contributions. By showing an initial value, multiple increases and decreases, and a final total, it helps analyze the impact of each step on the overall result. It is commonly used in financial statements, budget comparisons, and phased metric breakdowns.',
    useCases: [
      'Show the incremental increases and decreases in financial data such as revenue and costs',
      'Compare budget vs. actuals and analyze the contribution of each variance',
      'Display phased changes in project progress or key metrics',
      'Analyze the impact of channels, regions, or departments on overall metrics',
    ],
    config: [
      {
        name: 'Configuration Options',
        config: [
          {
            property: 'type',
            type: 'required',
            valueType: 'string',
            description: 'Value must be "waterfall".',
          },
          {
            property: 'data',
            type: 'required',
            valueType: 'Object[]',
            description: 'Chart data.',
          },
          {
            property: 'data.category',
            type: 'required',
            valueType: 'string',
            description: 'Step name or category name.',
          },
          {
            property: 'data.value',
            type: 'optional',
            valueType: 'number',
            description:
              'Increase or decrease for the step (positive for increase, negative for decrease).',
          },
          {
            property: 'data.isIntermediateTotal',
            type: 'optional',
            valueType: 'boolean',
            description: 'Whether this is an intermediate total bar, default is false.',
          },
          {
            property: 'data.isTotal',
            type: 'optional',
            valueType: 'boolean',
            description: 'Whether this is a total bar, default is false.',
          },
          {
            property: 'title',
            type: 'optional',
            valueType: 'string',
            description: 'Chart title.',
          },
          {
            property: 'axisXTitle',
            type: 'optional',
            valueType: 'string',
            description: 'X-axis title.',
          },
          {
            property: 'axisYTitle',
            type: 'optional',
            valueType: 'string',
            description: 'Y-axis title.',
          },
          {
            property: 'label',
            type: 'optional',
            valueType: 'boolean | { format: string }',
            description:
              'By default, increases show + and decreases show −. The starting value and totals do not get a leading +. Use false to hide labels or set a D3 number format.',
          },
          {
            property: 'theme',
            type: 'optional',
            valueType: 'BuiltinThemeName | ThemeSpec',
            description:
              'Built-in theme name or custom theme object; default is "default". See Documentation → Custom Themes.',
          },
          {
            property: 'style',
            type: 'optional',
            valueType: 'Object',
            description: 'Chart style.',
          },
          {
            property: 'style.backgroundColor',
            type: 'optional',
            valueType: 'string',
            description: 'Must be a valid color value.',
          },
          {
            property: 'style.palette',
            type: 'optional',
            valueType: 'string[]',
            description:
              'Order is [positive color, negative color, total color], default is ["#FF4D4F", "#2EBB59", "#1783FF"].',
          },
        ],
      },
    ],
  },
  examples: [
    {
      title: 'Intermediate subtotal',
      description: 'Intermediate subtotal',
      json: {
        type: 'waterfall',
        data: [
          { category: 'Q1', value: 120000000 },
          { category: 'Q2', value: 569000000 },
          { category: 'Q3', value: 231000000 },
          { category: 'Q1-Q3 Subtotal', isIntermediateTotal: true },
          { category: 'Q4', value: 185000000 },
          { category: 'Adjustments', value: -142000000 },
          { category: 'Grand Total', isTotal: true },
        ],
        title: 'Quarterly Revenue Waterfall',
      },
      dsl: 'vis waterfall\ndata\n  - category "Q1"\n    value 120000000\n  - category "Q2"\n    value 569000000\n  - category "Q3"\n    value 231000000\n  - category "Q1-Q3 Subtotal"\n    isIntermediateTotal true\n  - category "Q4"\n    value 185000000\n  - category "Adjustments"\n    value -142000000\n  - category "Grand Total"\n    isTotal true\ntitle "Quarterly Revenue Waterfall"',
    },
    {
      title: 'Positive and negative changes with a total',
      description: 'Receipts add to the opening cash balance, while payments reduce it.',
      json: {
        type: 'waterfall',
        data: [
          { category: 'Opening', value: 120 },
          { category: 'Receipts', value: 65 },
          { category: 'Payments', value: -40 },
          { category: 'Closing', isTotal: true },
        ],
        title: 'Cash Balance Changes',
        axisYTitle: 'Amount (10k CNY)',
      },
      dsl: 'vis waterfall\ndata\n  - category Opening\n    value 120\n  - category Receipts\n    value 65\n  - category Payments\n    value -40\n  - category Closing\n    isTotal true\ntitle "Cash Balance Changes"\naxisYTitle "Amount (10k CNY)"',
    },
    {
      title: 'Multiple subtotals and a final total',
      description: 'Multiple subtotals and a final total',
      json: {
        type: 'waterfall',
        data: [
          { category: 'Q1 Revenue', value: 850 },
          { category: 'Q1 Cost', value: -520 },
          { category: 'Q1 Profit', isIntermediateTotal: true },
          { category: 'Q2 Revenue', value: 920 },
          { category: 'Q2 Cost', value: -480 },
          { category: 'Q2 Profit', isIntermediateTotal: true },
          { category: 'Q3 Revenue', value: 780 },
          { category: 'Q3 Cost', value: -450 },
          { category: 'Q3 Profit', isIntermediateTotal: true },
          { category: 'Q4 Revenue', value: 1100 },
          { category: 'Q4 Cost', value: -550 },
          { category: 'Q4 Profit', isIntermediateTotal: true },
          { category: 'Annual Net Profit', isTotal: true },
        ],
        title: 'Quarterly Revenue Change Waterfall',
        axisXTitle: 'Quarter',
        axisYTitle: 'Amount (10K CNY)',
      },
      dsl: 'vis waterfall\ndata\n  - category "Q1 Revenue"\n    value 850\n  - category "Q1 Cost"\n    value -520\n  - category "Q1 Profit"\n    isIntermediateTotal true\n  - category "Q2 Revenue"\n    value 920\n  - category "Q2 Cost"\n    value -480\n  - category "Q2 Profit"\n    isIntermediateTotal true\n  - category "Q3 Revenue"\n    value 780\n  - category "Q3 Cost"\n    value -450\n  - category "Q3 Profit"\n    isIntermediateTotal true\n  - category "Q4 Revenue"\n    value 1100\n  - category "Q4 Cost"\n    value -550\n  - category "Q4 Profit"\n    isIntermediateTotal true\n  - category "Annual Net Profit"\n    isTotal true\ntitle "Quarterly Revenue Change Waterfall"\naxisXTitle "Quarter"\naxisYTitle "Amount (10K CNY)"',
    },
  ],
};
