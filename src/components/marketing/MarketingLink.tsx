import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { useInRouterContext, useNavigate } from 'react-router-dom';

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

function isInternalAppHref(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//');
}

function RouterAnchor({ href, onClick, target, download, ...rest }: Props) {
  const navigate = useNavigate();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      target === '_blank' ||
      download !== undefined
    ) {
      return;
    }
    if (isInternalAppHref(href)) {
      e.preventDefault();
      navigate(href);
    }
  };

  return <a href={href} onClick={handleClick} target={target} download={download} {...rest} />;
}

/**
 * Router-aware anchor for MarketingLayout and public resource pages.
 * Renders a plain `<a>` during SSR prerendering (no Router mounted) and uses
 * client-side SPA navigation when mounted inside React Router.
 */
export function MarketingLink(props: Props) {
  const inRouter = useInRouterContext();
  return inRouter ? <RouterAnchor {...props} /> : <a {...props} />;
}
