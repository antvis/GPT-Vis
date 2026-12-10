import { ReleasePage, releaseMetadata, releaseParams } from '../../../../releases/ReleasePages';

export const dynamicParams = false;
export const generateStaticParams = releaseParams;

export async function generateMetadata({ params }: { params: Promise<{ version: string }> }) {
  return releaseMetadata('zh', (await params).version);
}

export default async function Page({ params }: { params: Promise<{ version: string }> }) {
  return <ReleasePage locale="zh" version={(await params).version} />;
}
