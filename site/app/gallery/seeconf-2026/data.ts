export const assetRoot = '/gallery/seeconf-2026';

export interface Work {
  id: number;
  authorName: string;
  createdAt: string;
  content: {
    title: string;
    insight: string;
    visualization: { chartType: string; config: Record<string, unknown> };
    datasetId: string;
    sourceLabel: string;
    questionId: string;
    question: string;
    themeId: string;
    layoutId: string;
  };
}
