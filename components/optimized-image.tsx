'use client'

import { useState } from 'react'
import Image, { type ImageProps } from 'next/image'

/**
 * OptimizedImage — wraps next/image with:
 * • Smooth fade-in on load (no pop-in)
 * • A tinted placeholder shimmer while loading
 * • Correct defaults for quality and loading
 */
type OptimizedImageProps = Omit<ImageProps, 'onLoad'> & {
  /** Warm tint placeholder matching the site's stone palette */
  placeholderColor?: string
}

export default function OptimizedImage({
  placeholderColor = '#E8E4DD',
  className = '',
  style,
  quality,
  ...props
}: OptimizedImageProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div
      className="optimized-img-wrapper relative w-full h-full overflow-hidden"
      style={{
        backgroundColor: placeholderColor,
        ...(!loaded && {
          // Shimmer animation while loading
          backgroundImage: `linear-gradient(
            110deg,
            ${placeholderColor} 0%,
            ${placeholderColor}dd 40%,
            ${placeholderColor}99 50%,
            ${placeholderColor}dd 60%,
            ${placeholderColor} 100%
          )`,
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s ease-in-out infinite',
        }),
      }}
    >
      <Image
        {...props}
        quality={quality ?? 75}
        className={`${className} optimized-img ${loaded ? 'optimized-img--loaded' : ''}`}
        style={{
          ...style,
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.4s ease-in-out',
        }}
        onLoad={() => setLoaded(true)}
      />
    </div>
  )
}
