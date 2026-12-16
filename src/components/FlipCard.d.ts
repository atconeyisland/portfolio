import type { ReactNode } from 'react';

type FlipCardProps = {
  front?: ReactNode;
  back?: ReactNode;
  flipped?: boolean;
  onFlipChange?: (flipped: boolean) => void;
  ariaLabel?: string;
  className?: string;
};

export default function FlipCard(props: FlipCardProps): JSX.Element;
