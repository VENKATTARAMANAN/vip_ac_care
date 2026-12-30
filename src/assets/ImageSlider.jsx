import { useEffect, useState } from 'react'

export default function ImageSlider({ images = [], delay = 3000 }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = images.length
  const safeIndex = count ? index % count : 0

  const go = (i) => {
    if (!count) return
    setIndex((i + count) % count)
  }

  useEffect(() => {
    if (paused || count < 2) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), delay)
    return () => clearTimeout(timer)
  }, [safeIndex, paused, count, delay])

  if (!count) return null

  return (
    <div
      className="slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="slider-track" style={{ transform: `translateX(-${safeIndex * 100}%)` }}>
        {images.map((img, i) => (
          <img key={`${img.src}-${i}`} src={img.src} alt={img.alt} />
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            className="slider-arrow prev"
            onClick={() => go(safeIndex - 1)}
            aria-label="Previous image"
          >
            ‹
          </button>
          <button
            type="button"
            className="slider-arrow next"
            onClick={() => go(safeIndex + 1)}
            aria-label="Next image"
          >
            ›
          </button>

          <div className="slider-dots">
            {images.map((img, i) => (
              <button
                type="button"
                key={`${img.src}-dot-${i}`}
                className={i === safeIndex ? 'active' : ''}
                onClick={() => go(i)}
                aria-label={`Go to image ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
