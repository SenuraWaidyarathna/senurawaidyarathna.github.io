import { useState, useLayoutEffect, useRef } from 'react'
import { Pause, Play, RotateCcw, MousePointer2 } from 'lucide-react'
import { choreograph, ringPoint } from './motion'
import { team, pairCount } from './team'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export function Agents() {
  const layer = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(!reduced.matches)
  const [round, setRound] = useState(0)
  useLayoutEffect(() => {
    function change() {
      setActive(!reduced.matches)
    }
    reduced.addEventListener('change', change)
    return () => reduced.removeEventListener('change', change)
  }, [])
  useLayoutEffect(() => {
    if (!active) return
    const home = document.getElementById('home')!
    const play = scrollY < 24 && (!location.hash || location.hash === '#home')
    if (play) home.classList.add('preparing')
    let disposed = false
    let stop: (() => void) | undefined
    const img = home.querySelector('img')!
    const boot = layer.current!.querySelector<HTMLElement>('.boot')!
    if (play) boot.classList.add('running')
    const assets = Promise.race([
      Promise.allSettled([
        document.fonts.load('40px Anton'),
        document.fonts.load('16px "DM Sans Variable"'),
        document.fonts.load('12px "IBM Plex Mono"'),
        img.decode(),
      ]),
      new Promise((resolve) => setTimeout(resolve, 530)),
    ])
    const delay = play
      ? new Promise((resolve) => setTimeout(resolve, 680))
      : Promise.resolve()
    Promise.all([assets, delay]).then(() => {
      if (disposed) return
      boot.classList.remove('running')
      stop = choreograph(layer.current!, play && scrollY < 24)
    })
    return () => {
      disposed = true
      boot.classList.remove('running')
      stop?.()
      home.classList.remove('preparing')
    }
  }, [active, round])
  function replay() {
    history.replaceState(null, '', location.pathname + location.search)
    window.scrollTo({ top: 0, behavior: 'instant' })
    setActive(true)
    setRound((r) => r + 1)
  }
  return (
    <>
      <div
        ref={layer}
        className={active ? 'fleet enabled' : 'fleet'}
        aria-hidden="true"
      >
        <div className="boot">
          <div className="orbit">
            {team.map(([name, color], i) => {
              const { x, y } = ringPoint(i, 53)
              return (
                <i
                  key={name}
                  style={{
                    backgroundColor: color,
                    transform: `translate(${x}px,${y}px)`,
                  }}
                />
              )
            })}
          </div>
          <img src="/sw.svg" alt="" width="50" height="23" />
          <small>Senura Waidyarathna</small>
        </div>
        {team.map(([name, color], i) => (
          <div className="pointer" key={i}>
            <i style={{ background: color }} />
            <svg viewBox="0 0 24 25" width="22" height="23" fill={color}>
              <path
                stroke="#fff"
                strokeWidth="1.4"
                strokeLinejoin="round"
                d="M1 1 22 10 13 13 10 23Z"
              />
            </svg>
            <span style={{ backgroundColor: color }}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              {name}
            </span>
          </div>
        ))}
        <div className="selection title-frame">
          <i />
          <i />
          <i />
          <i />
        </div>
        {team.slice(0, pairCount).map(([name]) => (
          <div className="selection" key={'s' + name}>
            <i />
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
      <div
        className="agent-dock"
        role="group"
        aria-label="Animated cursor controls"
      >
        <MousePointer2 size={17} aria-hidden="true" fill="currentColor" />
        <span>{active ? team.length + ' agents' : 'Agents off'}</span>
        <button
          title={
            active ? 'Turn off animated cursors' : 'Turn on animated cursors'
          }
          aria-label={
            active ? 'Stop animated cursors' : 'Play animated cursors'
          }
          onClick={() => setActive(!active)}
        >
          {active ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
        <button
          title="Replay introduction"
          aria-label="Replay introduction"
          onClick={replay}
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </>
  )
}
