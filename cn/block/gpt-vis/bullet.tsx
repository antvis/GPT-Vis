'use client';

import type { BulletConfig } from '@antv/gpt-vis';
import { GPTVis, type GPTVisProps } from './gpt-vis';

export interface BulletProps extends Omit<GPTVisProps, 'content'> {
  config: Omit<BulletConfig, 'type'>;
}

export function Bullet({ config, ...props }: BulletProps) {
  return <GPTVis content={{ type: 'bullet', ...config }} {...props} />;
}
