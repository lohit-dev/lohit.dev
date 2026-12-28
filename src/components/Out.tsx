import type { ReactNode } from 'react';

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  // Set when it is styled as a button, so it gets the button's hover colours.
  button?: boolean;
};

// A link that opens in a new tab.
export default function Out({ href, children, className, button }: Props) {
  return (
    <a href={href} target="_blank" rel="noopener" className={className} data-button={button ? '' : undefined}>
      {children}
    </a>
  );
}
