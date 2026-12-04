import { usePageMeta } from '../lib/seo';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
}

export function SeoHead({ title, description, path }: SeoHeadProps) {
  usePageMeta({ title, description, path });
  return null;
}
