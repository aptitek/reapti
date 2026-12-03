import type { Meta, StoryObj } from '@storybook/react-vite';
import { css } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { ScrollingHistogram } from '~/components/atoms/scrolling-histogram.tsx';

const DOWNLOAD_SERIES = [
  12, 18, 26, 22, 34, 48, 41, 56, 62, 54, 71, 68, 82, 76, 64, 72, 85, 79,
];
const UPLOAD_SERIES = [
  4, 6, 9, 8, 12, 15, 11, 18, 21, 16, 24, 19, 28, 22, 17, 21, 26, 23,
];

const meta = {
  title: 'Atoms/ScrollingHistogram',
  component: ScrollingHistogram,
  parameters: { layout: 'centered' },
  args: {
    series: [
      {
        id: 'upload',
        label: 'Upload',
        values: UPLOAD_SERIES,
        tone: 'secondary',
      },
      {
        id: 'download',
        label: 'Download',
        values: DOWNLOAD_SERIES,
        tone: 'tertiary',
      },
    ],
    mode: 'area',
    historyLength: 20,
    unit: 'MB/s',
    showGrid: true,
    showLegend: true,
    showLiveDot: true,
  },
} satisfies Meta<typeof ScrollingHistogram>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NetworkDualSeries: Story = {
  render: (args) => (
    <Box className={css({ minInlineSize: 'md' })}>
      <ScrollingHistogram
        series={args.series}
        mode={args.mode}
        historyLength={args.historyLength}
        unit={args.unit}
        showGrid={args.showGrid}
        showLegend={args.showLegend}
        showLiveDot={args.showLiveDot}
      />
    </Box>
  ),
};

export const ScrollingBarsMode: Story = {
  render: () => (
    <Box className={css({ minInlineSize: 'md' })}>
      <ScrollingHistogram
        series={[
          {
            id: 'throughput',
            label: 'Throughput',
            values: DOWNLOAD_SERIES,
            tone: 'primary',
          },
        ]}
        mode="bars"
        historyLength={18}
        unit="Mbps"
        testId="histogram-bars"
      />
    </Box>
  ),
};

export const CollectingEmptyState: Story = {
  render: () => (
    <Box className={css({ minInlineSize: 'md' })}>
      <ScrollingHistogram series={[]} testId="histogram-empty" />
    </Box>
  ),
};
