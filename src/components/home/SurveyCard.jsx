import { useState, useEffect } from 'react'
import { surveyConfig } from '../../data.js'
import styles from './SurveyCard.module.css'

// 用户问卷调查卡片：超过 deadline（东八区）后自动隐藏，无需人工下线
// 通过 className 区分挂载位置：PC 端首屏右下角 / 移动端日期下方
export default function SurveyCard({ className = '' }) {
  const [active, setActive] = useState(() => Date.now() < new Date(surveyConfig.deadline).getTime())

  useEffect(() => {
    if (!active) return
    const deadlineTime = new Date(surveyConfig.deadline).getTime()
    const timer = setInterval(() => {
      if (Date.now() >= deadlineTime) {
        setActive(false)
        clearInterval(timer)
      }
    }, 60 * 1000)
    return () => clearInterval(timer)
  }, [active])

  if (!active) return null

  return (
    <aside className={`${styles['survey-card']} ${className}`.trim()} aria-label="用户问卷调查">
      <img
        className={styles['survey-qr']}
        src={surveyConfig.qrImage}
        alt="用户问卷调查二维码（支付宝扫码填写）"
        draggable={false}
      />
      <div className={styles['survey-info']}>
        <p className={styles['survey-title']}>{surveyConfig.title}</p>
        <p className={styles['survey-note']}>
          {surveyConfig.note}
          <span className={styles['survey-note-deadline']}>{surveyConfig.deadlineLabel}</span>
        </p>
      </div>
    </aside>
  )
}
