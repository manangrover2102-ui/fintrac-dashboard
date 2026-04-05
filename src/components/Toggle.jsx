import '../styles/Toggle.css'

export default function Toggle({ on, onToggle }) {
  return (
    <button className={`toggle-switch ${on ? 'on' : ''}`} onClick={onToggle} aria-label="Toggle">
      <span className="toggle-thumb" />
    </button>
  )
}
