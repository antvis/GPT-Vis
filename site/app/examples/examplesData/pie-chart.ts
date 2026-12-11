export const pieChartData = {
  id: 'pie-chart',
  name: 'Pie Chart',
  galleryDsl:
    'vis pie\ndata\n  - category Android\n    value 72\n  - category iOS\n    value 27\n  - category Others\n    value 1\ntitle "Mobile OS Market Share"',
  galleryJson: {
    type: 'pie',
    data: [
      { category: 'Android', value: 72 },
      { category: 'iOS', value: 27 },
      { category: 'Others', value: 1 },
    ],
    title: 'Mobile OS Market Share',
  },
  description:
    'A pie chart is a circular statistical chart divided into several sectors. In a pie chart, the arc length (as well as the central angle and area) of each sector represents the proportion of that category to the whole, and these sectors together form a complete circle. The most prominent function of a pie chart is to show proportions. Conventionally, people also use pie charts to compare the sizes of sectors to gain an understanding of the data. However, since humans are less perceptive of angles than lengths, pie charts are often inadequate when exact values need to be expressed (especially when values are close or numerous); bar charts are recommended instead. In terms of data, a pie chart generally requires one categorical data field and one continuous data field. It is worth noting that the data in the categorical field should, in the context of the chart, constitute a whole (e.g., Product A, Product B, and Product C make up the entire product line), rather than being independent and unrelated.',
  knowledge: {
    introduction:
      'A pie chart is a circular statistical chart divided into several sectors. In a pie chart, the arc length (as well as the central angle and area) of each sector represents the proportion of that category to the whole, and these sectors together form a complete circle. The most prominent function of a pie chart is to show proportions. Conventionally, people also use pie charts to compare the sizes of sectors to gain an understanding of the data. However, since humans are less perceptive of angles than lengths, pie charts are often inadequate when exact values need to be expressed (especially when values are close or numerous); bar charts are recommended instead. In terms of data, a pie chart generally requires one categorical data field and one continuous data field. It is worth noting that the data in the categorical field should, in the context of the chart, constitute a whole (e.g., Product A, Product B, and Product C make up the entire product line), rather than being independent and unrelated.',
    useCases: [
      'Used to show the proportion of components, such as market share, budget allocation, etc.',
      'To highlight the proportion of a specific part within the whole',
    ],
    config: [
      {
        name: 'Configuration Options',
        config: [
          {
            property: 'type',
            type: 'required',
            valueType: 'string',
            description: 'Value must be "pie".',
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
            description: 'Category name.',
          },
          {
            property: 'data.value',
            type: 'required',
            valueType: 'number',
            description: 'Data value. Percentage values cannot be used.',
          },
          {
            property: 'innerRadius',
            type: 'optional',
            valueType: 'number',
            description: 'Set to 0.6 to enable donut chart mode.',
          },
          {
            property: 'label',
            type: 'optional',
            valueType: 'boolean | { format: string }',
            description:
              'Share labels are on by default. Use false to hide them or a D3 format such as .2% to show percentages with two decimal places.',
          },
          {
            property: 'title',
            type: 'optional',
            valueType: 'string',
            description: 'Chart title.',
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
            description: 'Must be an array of valid color values.',
          },
        ],
      },
    ],
  },
  examples: [
    {
      title: 'Part-to-whole comparison',
      description: 'Part-to-whole comparison',
      json: {
        type: 'pie',
        data: [
          { category: 'Android', value: 71.8 },
          { category: 'iOS', value: 27.2 },
          { category: 'HarmonyOS', value: 0.6 },
          { category: 'Others', value: 0.4 },
        ],
        title: '2024 Global Mobile OS Market Share',
      },
      dsl: 'vis pie\ndata\n  - category Android\n    value 71.8\n  - category iOS\n    value 27.2\n  - category HarmonyOS\n    value 0.6\n  - category Others\n    value 0.4\ntitle "2024 Global Mobile OS Market Share"',
    },
    {
      title: 'Donut chart',
      description: 'Cloud and other IT budget shares, shown to two decimal places.',
      json: {
        type: 'pie',
        data: [
          { category: 'Cloud', value: 300 },
          { category: 'Other', value: 20 },
        ],
        innerRadius: 0.6,
        title: 'Enterprise IT Budget Allocation',
        label: { format: '.2%' },
      },
      dsl: 'vis pie\ndata\n  - category Cloud\n    value 300\n  - category Other\n    value 20\ninnerRadius 0.6\ntitle "Enterprise IT Budget Allocation"\nlabel\n  format ".2%"',
    },
  ],
};
