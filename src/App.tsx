import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Code, X } from '@phosphor-icons/react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react'
import Scene3D from './Scene3D.tsx'
import { slides, type Slide } from './scenes.ts'
import './App.css'

function BrandLogo({ compact = false }: { compact?: boolean }) {
  return <img className={compact ? 'brand-logo brand-logo-compact' : 'brand-logo'} src="/brand/logoheader.png" alt="Pediloo" />
}

function SlideContent({ slide, cover, flipped }: { slide: Slide; cover: boolean; flipped: boolean }) {
  const [showCode, setShowCode] = useState(false)

  if (cover) {
    return (
      <div className="cover-layout">
        <div className="cover-copy">
          <BrandLogo />
          <h1>{slide.title}</h1>
          <p>{slide.subtitle ?? 'React 19 · Express 5 · SQLite'}</p>
        </div>
        <Scene3D scene={slide.scene} ambient />
      </div>
    )
  }

  const hasEvidence = slide.code || slide.source
  return (
    <div className="content-layout">
      <div className="slide-heading">
        <h1>{slide.title}</h1>
        {hasEvidence && (
          <button type="button" className="code-toggle" aria-expanded={showCode} onClick={() => setShowCode((v) => !v)}>
            {showCode ? <X size={16} /> : <Code size={16} />} {showCode ? 'Cerrar' : 'Ver código'}
          </button>
        )}
      </div>
      <div className={flipped ? 'split is-flipped' : 'split'}>
        <div className="scene-wrap">
          <Scene3D scene={slide.scene} />
          {showCode && (
            <div className="code-panel">
              {slide.code && <><p className="code-panel-head">{slide.code.file}</p><pre><code>{slide.code.code}</code></pre></>}
              {slide.source && <p className="source-line">{slide.source}</p>}
            </div>
          )}
        </div>
        <ol className="theory">
          {slide.points.map((point) => <li key={point.title}><strong>{point.title}</strong><span>{point.text}</span></li>)}
        </ol>
      </div>
    </div>
  )
}

function App() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const prefersReducedMotion = useReducedMotion()
  const currentSlide = slides[currentIndex]

  const goTo = useCallback((index: number) => setCurrentIndex(Math.max(0, Math.min(index, slides.length - 1))), [])
  const goNext = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo])
  const goPrevious = useCallback(() => goTo(currentIndex - 1), [currentIndex, goTo])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // espacio sobre un botón enfocado pulsa ese botón, no cambia de diapositiva
      if (event.key === ' ' && (event.target as Element).closest('button')) return
      if (event.key === 'ArrowRight' || event.key === ' ' || event.key === 'PageDown') { event.preventDefault(); goNext() }
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); goPrevious() }
      if (event.key === 'Home') goTo(0)
      if (event.key === 'End') goTo(slides.length - 1)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goNext, goPrevious, goTo])

  useEffect(() => { document.title = `${currentSlide.label} | Pediloo` }, [currentSlide.label])

  return (
    <MotionConfig reducedMotion={prefersReducedMotion ? 'always' : 'never'}>
      <main className="deck">
        <header className="deck-header">
          <button className="brand-button" type="button" onClick={() => goTo(0)} aria-label="Volver al inicio"><BrandLogo compact /><span>lógica y flujo</span></button>
          <div className="header-meta"><span>Presentación técnica</span><strong>{String(currentIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</strong></div>
        </header>
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            className="slide"
            key={currentSlide.id}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -6 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-label={`Diapositiva ${currentIndex + 1}: ${currentSlide.label}`}
          >
            <SlideContent slide={currentSlide} cover={currentIndex === 0 || currentIndex === slides.length - 1} flipped={currentIndex % 2 === 0} />
          </motion.section>
        </AnimatePresence>
        <footer className="deck-footer">
          <div className="slide-position"><span>{currentSlide.label}</span><strong>{String(currentIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</strong></div>
          <nav className="slide-nav" aria-label="Navegación de diapositivas">
            <button type="button" onClick={goPrevious} disabled={currentIndex === 0} aria-label="Diapositiva anterior"><ArrowLeft size={19} /></button>
            <div className="slide-dots">{slides.map((slide, index) => <button key={slide.id} type="button" className={index === currentIndex ? 'is-active' : ''} onClick={() => goTo(index)} aria-label={`Ir a ${slide.label}`} aria-current={index === currentIndex ? 'step' : undefined} />)}</div>
            <button type="button" onClick={goNext} disabled={currentIndex === slides.length - 1} aria-label="Diapositiva siguiente"><ArrowRight size={19} /></button>
          </nav>
        </footer>
      </main>
    </MotionConfig>
  )
}

export default App
