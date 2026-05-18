'use client'

import { useState, useRef } from 'react'
import OptimizedImage from '@/components/optimized-image'
import { motion, useInView } from 'framer-motion'
import { ZoomIn, FileText } from 'lucide-react'

const ZOOM = 2.5
const LENS_SIZE = 160

interface Plan {
  name: string
  images: string[]
}

interface PlanMagnifierProps {
  plans?: Plan[]
}

export default function PlanMagnifier({ plans = [] }: PlanMagnifierProps) {
  const [activePlanIdx, setActivePlanIdx] = useState(0)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)
  const imgRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef, { once: true, margin: '-80px' })

  if (!plans || plans.length === 0) return null

  const currentPlan = plans[activePlanIdx]
  const currentImage = currentPlan.images[activeImageIdx] || '/images/plan.jpg'

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imgRef.current) return
    const rect = imgRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    setMousePos({ x, y })
  }

  const lensX = mousePos.x - LENS_SIZE / 2
  const lensY = mousePos.y - LENS_SIZE / 2

  const bgPosX = -(mousePos.x * ZOOM - LENS_SIZE / 2)
  const bgPosY = -(mousePos.y * ZOOM - LENS_SIZE / 2)

  return (
    <section ref={sectionRef} className="py-24 px-6 lg:px-16 bg-[#1A1A1A]">
      <div className="max-w-screen-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="mb-12"
        >
          <p className="font-body text-xs tracking-[0.3em] uppercase text-[#CD7F32] mb-3">
            Plans Techniques
          </p>
          <h2 className="font-display text-4xl lg:text-5xl font-light text-[#F5F5F5] leading-none">
            Plans & Documents
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start"
        >
          {/* Plan with magnifier */}
          <div className="lg:col-span-3">
            <div
              ref={imgRef}
              className="relative w-full aspect-[4/3] overflow-hidden cursor-crosshair border border-white/10"
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              <OptimizedImage
                src={currentImage}
                alt={`Plan: ${currentPlan.name}`}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 60vw"
                quality={80}
                placeholderColor="#1A1A1A"
              />

              {/* Lens */}
              {isHovering && imgRef.current && (
                <div
                  className="absolute pointer-events-none border-2 border-[#CD7F32] overflow-hidden shadow-2xl z-10"
                  style={{
                    left: lensX,
                    top: lensY,
                    width: LENS_SIZE,
                    height: LENS_SIZE,
                    borderRadius: '50%',
                  }}
                >
                  <div
                    style={{
                      width: imgRef.current.offsetWidth * ZOOM,
                      height: imgRef.current.offsetHeight * ZOOM,
                      backgroundImage: `url('${currentImage}')`,
                      backgroundSize: `${imgRef.current.offsetWidth * ZOOM}px ${imgRef.current.offsetHeight * ZOOM}px`,
                      backgroundPosition: `${bgPosX}px ${bgPosY}px`,
                      backgroundRepeat: 'no-repeat',
                    }}
                  />
                </div>
              )}

              {/* Zoom hint */}
              {!isHovering && (
                <div className="absolute bottom-4 right-4 flex items-center gap-2 font-body text-[10px] tracking-[0.2em] uppercase bg-[#CD7F32] text-white px-3 py-1.5">
                  <ZoomIn size={12} />
                  Survoler pour zoomer
                </div>
              )}
            </div>

            <p className="font-body text-xs text-white/40 mt-3 tracking-wide">
              {currentPlan.name} {currentPlan.images.length > 1 ? `— Image ${activeImageIdx + 1} / ${currentPlan.images.length}` : ''}
            </p>

            {/* Image thumbnails for current plan */}
            {currentPlan.images.length > 1 && (
              <div className="flex gap-2 mt-4">
                {currentPlan.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIdx(i)}
                    className={`relative w-16 h-12 border transition-colors ${
                      i === activeImageIdx ? 'border-[#CD7F32]' : 'border-white/20 hover:border-white/40'
                    }`}
                  >
                    <OptimizedImage
                      src={img}
                      alt={`${currentPlan.name} — Image ${i + 1}`}
                      fill
                      className="object-cover"
                      sizes="64px"
                      quality={60}
                      placeholderColor="#1A1A1A"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Plans list */}
          <div className="lg:col-span-2 space-y-3">
            <p className="font-body text-xs tracking-[0.15em] uppercase text-[#CD7F32] mb-4">Plans du projet</p>
            {plans.map((plan, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setActivePlanIdx(idx)
                  setActiveImageIdx(0)
                }}
                className={`w-full flex items-center justify-between p-4 border transition-colors group cursor-pointer ${
                  idx === activePlanIdx
                    ? 'border-[#CD7F32] bg-[#CD7F32]/5'
                    : 'border-white/10 hover:border-[#CD7F32]/50'
                }`}
              >
                <div className="text-left">
                  <p className={`font-body text-sm group-hover:text-white transition-colors ${
                    idx === activePlanIdx ? 'text-[#CD7F32]' : 'text-white/80'
                  }`}>
                    {plan.name}
                  </p>
                  <p className="font-body text-xs text-white/30 mt-0.5">{plan.images.length} image{plan.images.length > 1 ? 's' : ''}</p>
                </div>
                <FileText size={16} className={idx === activePlanIdx ? 'text-[#CD7F32]' : 'text-white/40'} />
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
