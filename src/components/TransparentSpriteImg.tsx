import React, { useEffect, useState } from 'react';
import {
  getCachedTransparentSpriteUrl,
  getTransparentSpriteUrl,
} from '../utils/transparentSprite';

interface TransparentSpriteImgProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  draggable?: boolean;
  onError?: () => void;
}

export const TransparentSpriteImg: React.FC<TransparentSpriteImgProps> = ({
  src,
  alt,
  className = '',
  style,
  draggable = false,
  onError,
}) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(
    () => getCachedTransparentSpriteUrl(src) || src
  );

  useEffect(() => {
    let cancelled = false;
    const cached = getCachedTransparentSpriteUrl(src);
    if (cached) {
      setResolvedSrc(cached);
      return undefined;
    }
    setResolvedSrc(src);
    getTransparentSpriteUrl(src).then((png) => {
      if (!cancelled) setResolvedSrc(png);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={draggable}
      onError={onError}
      className={className}
      style={style}
    />
  );
};
