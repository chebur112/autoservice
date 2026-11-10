import styles from './ServiceSign.module.css'

export function ServiceSign({ size = 40 }: { size?: number }) {
  return (
    <svg className={styles.sign} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="5" fill="#1b4f9c" />
      <rect x="3" y="3" width="34" height="34" rx="3.5" fill="none" stroke="#fff" strokeWidth="1.5" />
      <rect x="9" y="9" width="22" height="22" fill="#fff" />
      <g transform="rotate(-45 20 20)">
        <rect x="18.4" y="16" width="3.2" height="12" rx="1" fill="#2c3036" />
        <path d="M15.2 15.8a4.8 4.8 0 1 1 9.6 0l-2.2 0-0.9-2.6h-3.4l-0.9 2.6z" fill="#2c3036" />
      </g>
    </svg>
  )
}
