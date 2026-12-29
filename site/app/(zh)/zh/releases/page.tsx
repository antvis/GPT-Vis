import { ReleaseIndex, releaseMetadata } from '../../../releases/ReleasePages';

export const metadata = releaseMetadata('zh');
export default function Page() {
  return <ReleaseIndex locale="zh" />;
}
