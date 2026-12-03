import type { ChatTransport, UIMessage, UIMessageChunk } from 'ai';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const revenue = [18, 28, 24, 45, 54, 72];
export const DEMO_SCENARIOS = [
  {
    label: 'Monthly revenue',
    prompt: 'Show me revenue for the first half of the year.',
    type: 'column',
    insight:
      'Revenue grew from $18k in January to $72k in June — a fourfold increase. March was the only month with a decline.',
  },
  {
    label: 'Show the trend',
    prompt: 'Use a line chart to show the revenue trend.',
    type: 'line',
    insight:
      'The overall trend is upward. After a dip in March, revenue rose for three consecutive months, reaching $72k in June.',
  },
  {
    label: 'Compare both quarters',
    prompt: 'Compare total revenue in Q1 and Q2.',
    type: 'bar',
    insight:
      'Q2 brought in $171k, compared with $70k in Q1 — an increase of 144%. June alone exceeded the entire first quarter.',
  },
] as const;

export type DemoMessage = UIMessage<
  { complete?: boolean },
  { chart: { input: string; count: number; total: number; change: number } }
>;
type Playback = { active: boolean; reduced: boolean };

/** Browser-local AI SDK transport: the agent is simulated; chart rendering is real.
 * Production integrations can replace this with DefaultChatTransport.
 * The static demo makes no model requests and requires no API keys.
 */
export function createDemoTransport(
  t: (key: string) => string,
): ChatTransport<DemoMessage> & { setPlayback: (value: Playback) => void } {
  let playback: Playback = { active: false, reduced: false };
  return {
    setPlayback(value) {
      playback = value;
    },
    async reconnectToStream() {
      return null;
    },
    async sendMessages({ abortSignal, body }) {
      const selected = (body as { scenario?: number } | undefined)?.scenario ?? 0;
      const scenario = DEMO_SCENARIOS[selected] ?? DEMO_SCENARIOS[0];
      let cancelled = false;
      return new ReadableStream<UIMessageChunk>({
        async start(controller) {
          const check = () => {
            if (cancelled || abortSignal?.aborted) throw new DOMException('Aborted', 'AbortError');
          };
          const wait = async (ms: number) => {
            let elapsed = 0;
            while (elapsed < ms) {
              check();
              if (playback.reduced) return;
              await new Promise((resolve) => setTimeout(resolve, 60));
              if (playback.active) elapsed += 60;
            }
            check();
          };
          const emit = (chunk: UIMessageChunk) => {
            check();
            controller.enqueue(chunk);
          };
          const text = async (id: string, value: string) => {
            emit({ type: 'text-start', id });
            const chars = Array.from(value);
            for (let i = 0; i < chars.length; i += 4) {
              await wait(45);
              emit({ type: 'text-delta', id, delta: chars.slice(i, i + 4).join('') });
            }
            emit({ type: 'text-end', id });
          };
          try {
            emit({ type: 'start' });
            emit({ type: 'start-step' });
            await wait(350);
            await text('intro', t('I’ll read the revenue data and visualize it for you.'));
            emit({
              type: 'tool-input-available',
              toolCallId: 'read-revenue',
              toolName: 'query_data',
              dynamic: true,
              input: { file: 'revenue.csv', columns: ['month', 'revenue'] },
            });
            await wait(650);
            emit({
              type: 'tool-output-available',
              toolCallId: 'read-revenue',
              output: months.map((month, index) => ({ month, revenue: revenue[index] })),
            });
            emit({ type: 'finish-step' });
            emit({ type: 'start-step' });
            emit({
              type: 'tool-input-available',
              toolCallId: 'draw-revenue',
              toolName: 'render_chart',
              dynamic: true,
              input: { renderer: 'GPT-Vis', type: scenario.type },
            });
            await wait(250);
            for (let count = 1; count <= months.length; count++) {
              const points =
                selected === 2
                  ? [
                      {
                        category: 'Q1',
                        value: revenue.slice(0, Math.min(count, 3)).reduce((a, b) => a + b, 0),
                      },
                      ...(count > 3
                        ? [
                            {
                              category: 'Q2',
                              value: revenue.slice(3, count).reduce((a, b) => a + b, 0),
                            },
                          ]
                        : []),
                    ]
                  : months
                      .slice(0, count)
                      .map((month, index) => ({ category: t(month), value: revenue[index] }));
              const input = `vis ${scenario.type}\naxisXTitle false\naxisYTitle false\ndata\n${points.map((point) => `  - ${scenario.type === 'line' ? 'time' : 'category'} ${point.category}\n    value ${point.value}`).join('\n')}`;
              emit({
                type: 'data-chart',
                id: 'revenue-chart',
                data: {
                  input,
                  count,
                  total: revenue.slice(0, count).reduce((sum, value) => sum + value, 0),
                  change: Math.round((revenue[count - 1] / revenue[0] - 1) * 100),
                },
              });
              await wait(540);
            }
            emit({
              type: 'tool-output-available',
              toolCallId: 'draw-revenue',
              output: { renderer: 'GPT-Vis', rows: 6, state: 'rendered' },
            });
            await text('insight', t(scenario.insight));
            emit({ type: 'finish-step' });
            emit({ type: 'finish', finishReason: 'stop', messageMetadata: { complete: true } });
          } catch (error) {
            if (!cancelled && !abortSignal?.aborted) controller.error(error);
          } finally {
            if (!cancelled) {
              try {
                controller.close();
              } catch {
                /* An errored controller is already closed. */
              }
            }
          }
        },
        cancel() {
          cancelled = true;
        },
      });
    },
  };
}
