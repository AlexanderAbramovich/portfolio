import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'
import { translations } from '../../i18n'
import Barcode from '../Barcode/Barcode'
import styles from './Footer.module.css'

const TelegramIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8l-1.69 7.96c-.12.56-.46.7-.93.43l-2.58-1.9-1.24 1.2c-.14.14-.26.26-.52.26l.18-2.63 4.74-4.27c.2-.18-.05-.28-.32-.1L7.9 14.48l-2.53-.79c-.55-.17-.56-.55.12-.82l9.88-3.8c.46-.17.85.11.27.73z" fill="currentColor"/>
  </svg>
)

const VKIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M15.07 2H8.93C3.33 2 2 3.33 2 8.93v6.14C2 20.67 3.33 22 8.93 22h6.14C20.67 22 22 20.67 22 15.07V8.93C22 3.33 20.67 2 15.07 2zm2.79 13.38h-1.52c-.57 0-.75-.46-1.78-1.5-.89-.87-1.28-.99-1.5-.99-.31 0-.4.09-.4.52v1.37c0 .37-.12.59-1.1.59-1.62 0-3.41-.98-4.67-2.8-1.9-2.67-2.42-4.67-2.42-5.08 0-.22.09-.43.52-.43h1.52c.39 0 .54.18.69.6.76 2.18 2.03 4.09 2.55 4.09.2 0 .28-.09.28-.59V8.76c-.06-.97-.56-1.05-.56-1.4 0-.18.14-.37.38-.37h2.39c.33 0 .45.18.45.56v2.99c0 .33.14.45.24.45.2 0 .36-.12.72-.48 1.12-1.25 1.91-3.17 1.91-3.17.11-.22.28-.43.67-.43h1.52c.46 0 .56.23.46.56-.19.88-2.03 3.47-2.03 3.47-.16.26-.22.38 0 .67.16.2.69.69 1.04 1.1.65.75 1.14 1.38 1.27 1.81.15.43-.07.65-.5.65z" fill="currentColor"/>
  </svg>
)

function useIrkutskTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const tick = () => {
      try {
        setTime(new Intl.DateTimeFormat('ru-RU', {
          hour: '2-digit', minute: '2-digit', second: '2-digit',
          timeZone: 'Asia/Irkutsk',
        }).format(new Date()))
      } catch {
        setTime('')
      }
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return time
}

export default function Footer() {
  const { lang } = useLanguage()
  const t = translations[lang].footer
  const time = useIrkutskTime()

  return (
    <footer className={styles.footer}>
      <div className={`${styles.inner} container`}>
        <div className={styles.status}>
          <span className={styles.dot} />
          <span className="mono">{t.status}</span>
        </div>
        <div className={styles.metaCol}>
          <span className="mono">{t.timeLabel} · {time || 'UTC+8'}</span>
          <span className="mono">{t.reply}</span>
        </div>

        <nav className={styles.socials} aria-label="Social links">
          <a
            href="https://t.me/Abramovich_AB"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
            aria-label="Telegram"
          >
            <TelegramIcon />
          </a>
          <a
            href="https://vk.com/idkapen"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
            aria-label="VKontakte"
          >
            <VKIcon />
          </a>
        </nav>

        <div className={styles.copyCol}>
          <Barcode />
          <p className={`mono ${styles.copy}`}>{t.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
