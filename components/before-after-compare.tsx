'use client'

import { useState, useRef, useCallback } from 'react'
import OptimizedImage from '@/components/optimized-image'
import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { ChevronsLeftRight } from 'lucide-react'
import type { Project } from '@/lib/supabase/types'

interface BeforeAfterCompareProps {
  project?: Project
}

export default function BeforeAfterCompare({ project }: BeforeAfterCompareProps) {
  const [sliderPos, setSliderPos] = useState(50)
  const containerRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef, { once: true, margin: '-80px' })

  const handleMove = useCallback(
    (clientX: number) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
      setSliderPos((x / rect.width) * 100)
    },
    []
  )

  // Check if project has before/after images
  const hasBeforeAfter = project?.before_after_images && project.before_after_images.length >= 2
  const beforeImage = hasBeforeAfter ? project.before_after_images[0] : '/images/before.jpg'
  const afterImage = hasBeforeAfter ? project.before_after_images[1] : '/images/after.jpg'

  // Don't render if no project or no before/after images and images don't exist
  if (!hasBeforeAfter) return null

  return (
    <section ref={sectionRef} className="py-24 px-6 lg:px-16 max-w-screen-xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
        className="mb-12"
      >
        <p className="font-body text-xs tracking-[0.3em] uppercase text-[#CD7F32] mb-3">
          Transformation
        </p>
        <h2 className="font-display text-4xl lg:text-5xl font-light text-[#1A1A1A] leading-none">
          Avant / Après
        </h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={inView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.7, delay: 0.2 }}
      >
        <div
          ref={containerRef}
          className="relative w-full aspect-[16/9] overflow-hidden cursor-ew-resize select-none"
          onMouseMove={(e) => handleMove(e.clientX)}
          onTouchMove={(e) => handleMove(e.touches[0].clientX)}
        >
          {/* After image (full) */}
          <div className="absolute inset-0">
            <OptimizedImage
              src={afterImage}
              alt="Après rénovation"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 80vw"
              quality={75}
              placeholderColor="#1A1A1A"
            />
            <div className="absolute bottom-4 right-4 font-body text-[10px] tracking-[0.2em] uppercase bg-[#CD7F32] text-white px-3 py-1">
              Après
            </div>
          </div>

          {/* Before image (clipped) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${sliderPos}%` }}
          >
            <div className="absolute inset-0" style={{ width: `${(100 / sliderPos) * 100}%` }}>
              <OptimizedImage
                src={beforeImage}
                alt="Avant rénovation"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 80vw"
                quality={75}
                placeholderColor="#1A1A1A"
              />
            </div>
            <div className="absolute bottom-4 left-4 font-body text-[10px] tracking-[0.2em] uppercase bg-[#1A1A1A] text-white px-3 py-1">
              Avant
            </div>
          </div>

          {/* Divider line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(205,127,50,0.8)] z-10"
            style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
          >
            {/* Handle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-[#CD7F32] flex items-center justify-center shadow-lg">
              <ChevronsLeftRight size={16} className="text-white" />
            </div>
          </div>
        </div>
      </motion.div>

      <p className="font-body text-xs text-[#6B6B6B] mt-4 text-center tracking-wide">
        Glissez le curseur pour comparer
      </p>
    </section>
  )
}
