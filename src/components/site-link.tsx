// clickable-site-names: a website name that opens the site in a new tab; anything else stays text.
import { siteUrl } from '@/lib/hosts';

export function SiteLink({ site }: { site: string }) {
  const href = siteUrl(site);
  if (!href) return <>{site}</>;
  return (
    <a className="site-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${site} (opens in a new tab)`}>
      {site}<span aria-hidden="true"> ↗</span>
    </a>
  );
}
