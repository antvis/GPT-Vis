import Content, {
  generateStaticParams,
  pageMetadataFor,
} from '../../../../../examples/methods/[method]/PageContent';
export { generateStaticParams };
export const dynamicParams = false;
type Props = { params: Promise<{ method: string }> };
export function generateMetadata(props: Props) {
  return pageMetadataFor(props, 'zh');
}
export default function Page(props: Props) {
  return <Content {...props} locale="zh" />;
}
