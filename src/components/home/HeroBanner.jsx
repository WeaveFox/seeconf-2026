import { useState, useMemo, useEffect, useRef } from 'react'
import { conferenceInfo, pptDownloadUrl, ticketBuyUrl, getActiveTicketTier, getCountdown, getUrgencyLevel, pad2 } from '../../data.js'
import ShaderCanvas from './ShaderCanvas.jsx'
import HeroCursor from './HeroCursor.jsx'
import SurveyCard from './SurveyCard.jsx'
import styles from './HeroBanner.module.css'

const titleParts = [conferenceInfo.title.slice(0, 6), conferenceInfo.title.slice(6)]
const emptyCountdown = { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }

export default function HeroBanner() {
  const [watercolorReady, setWatercolorReady] = useState(false)
  const [enableWatercolor, setEnableWatercolor] = useState(false)
  const mobileMediaRef = useRef(null)
  const [activeTier, setActiveTier] = useState(() => getActiveTicketTier())
  const [countdown, setCountdown] = useState(emptyCountdown)
  const countdownTimerRef = useRef(null)

  const updateWatercolor = () => {
    const enable = !mobileMediaRef.current.matches
    setEnableWatercolor(enable)
    if (!enable) setWatercolorReady(false)
  }

  const urgencyLevel = useMemo(() => activeTier ? getUrgencyLevel(activeTier.endDate) : 'none', [activeTier])
  const showCountdown = useMemo(() => !!activeTier && urgencyLevel !== 'none', [activeTier, urgencyLevel])
  const isUrgent = useMemo(() => urgencyLevel === 'high' || urgencyLevel === 'critical', [urgencyLevel])
  const urgencyClass = styles[`urgency-${urgencyLevel}`] || ''

  const updateCountdown = () => {
    const tier = getActiveTicketTier()
    setActiveTier(tier)
    setCountdown(tier ? getCountdown(tier.endDate) : emptyCountdown)
  }

  const scrollTo = (anchor) => {
    const el = document.getElementById(anchor)
    if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  const onControlContextMenu = (event) => {
    if (event.pointerType === 'touch' || matchMedia('(hover: none) and (pointer: coarse)').matches) {
      event.preventDefault()
    }
  }

  useEffect(() => {
    mobileMediaRef.current = window.matchMedia('(max-width: 768px), (pointer: coarse)')
    updateWatercolor()
    mobileMediaRef.current.addEventListener('change', updateWatercolor)
    updateCountdown()
    countdownTimerRef.current = setInterval(updateCountdown, 1000)

    return () => {
      mobileMediaRef.current?.removeEventListener('change', updateWatercolor)
      clearInterval(countdownTimerRef.current)
    }
  }, [])

  return (
    <section id="hero" className={`${styles.hero} ${watercolorReady ? 'hero-watercolor-ready' : ''}`}>
      {enableWatercolor && <ShaderCanvas onReadyChange={(isReady) => setWatercolorReady(isReady)} />}
      {enableWatercolor && <HeroCursor />}
      {enableWatercolor && <div className={styles['hero-interaction']} aria-hidden="true" />}
      {/* Main hero text */}
      <div className={styles['hero-title']}>
        <h1><span className={styles['h1-word']}>SEE</span> <span className={styles['h1-word']}>Conf</span></h1>
        <div className={styles['hero-text-body']}>
          <p className={styles['hero-name']}>
            {titleParts.map((part, i) => (
              <span key={i} className={styles['hero-name-part']}>{part}</span>
            ))}
          </p>
          <p className={styles['hero-description']}>{conferenceInfo.slogan}</p>
        </div>
        <div className={styles['hero-cta']}>
          <div className={styles['hero-actions']}>
            <a
              className={styles['hero-buy-btn']}
              href="#guide"
              rel="noopener"
              onContextMenu={onControlContextMenu}
            >
              <span className={styles['btn-label']}>参会指南</span>
            </a>
            <a
              className={styles['hero-ppt-btn']}
              href={pptDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              onContextMenu={onControlContextMenu}
            >
              <svg className={styles['github-icon']} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.92 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
              PPT 下载 <span aria-hidden="true">↗</span>
            </a>
          </div>
          <p className={styles['hero-date']}><span className={styles['date-loc']}>杭州 · 蚂蚁 A 空间</span><span className={styles['date-sep']}> / </span>{conferenceInfo.date}</p>
          <SurveyCard className={styles['survey-inline']} />
        </div>
      </div>

      <SurveyCard className={styles['survey-corner']} />
      <button className={styles['hero-scroll-hint']} data-hero-scroll type="button" onClick={() => scrollTo('agenda')} onContextMenu={onControlContextMenu}>
        <span>向下滚动探索</span>
        <span className={styles['scroll-arrow']} aria-hidden="true" />
      </button>
    </section>
  )
}
