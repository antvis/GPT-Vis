import { ReleaseIndex, releaseMetadata } from '../../releases/ReleasePages';

export const metadata = releaseMetadata('en');
export default function Page() {
  return <ReleaseIndex locale="en" />;
}
