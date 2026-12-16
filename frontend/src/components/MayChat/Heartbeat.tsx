import styles from './MayChat.module.css'

type HeartbeatProps = {
  text: string
}

function Heartbeat({ text }: HeartbeatProps) {
  return (
    <div className={styles.heartbeat} aria-hidden="true">
      <svg viewBox="0 0 20 18">
        <path
          d="M10 17s-9-5.4-9-11.2A4.8 4.8 0 0 1 10 3a4.8 4.8 0 0 1 9 2.8C19 11.6 10 17 10 17z"
          fill="#e8364f"
          stroke="#8a1022"
          strokeWidth="0.6"
        />
        <ellipse cx="6" cy="6" rx="2.4" ry="1.3" fill="#fff" opacity="0.6" />
      </svg>
      <p>{text}</p>
    </div>
  )
}

export default Heartbeat
