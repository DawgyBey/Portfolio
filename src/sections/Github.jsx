import { useCallback, useEffect, useRef, useState } from 'react'
import SectionHead from '../components/SectionHead'
import Reveal from '../components/Reveal'

const REPOS = [
  {
    name: 'aws-react-ec2-cloudformation-github-actions',
    lang: 'CSS',
    note: 'No description provided.',
    url: 'https://github.com/DawgyBey/aws-react-ec2-cloudformation-github-actions',
  },
  {
    name: 'aws-ec2-cloudformation-github-actions',
    lang: 'GitHub Repo',
    note: 'No description provided.',
    url: 'https://github.com/DawgyBey/aws-ec2-cloudformation-github-actions',
  },
  {
    name: 'LAXSHOBA',
    lang: 'JavaScript',
    note: 'No description provided.',
    url: 'https://github.com/DawgyBey/LAXSHOBA',
  },
  {
    name: 'Yeti',
    lang: 'MIT License',
    note: 'No description provided.',
    url: 'https://github.com/DawgyBey/Yeti',
  },
  {
    name: 'Basic-Git-and-Github-Training',
    lang: 'GitHub Repo',
    note: 'Delete Lab 7',
    url: 'https://github.com/DawgyBey/Basic-Git-and-Github-Training',
  },
  {
    name: 'CodeCartel',
    lang: 'GitHub Repo',
    note: 'Hackathon ty c',
    url: 'https://github.com/DawgyBey/CodeCartel',
  },
  {
    name: 'WingCO',
    lang: 'JavaScript',
    note: 'A Chrome extension that turns rough workplace drafts into polished, context-aware messages.',
    url: 'https://github.com/DawgyBey/WingCO',
  },
]

/* ------------------------------------------------------------------ */
/*  Serene Horizon Stream                                              */
/*  On arrival, the section gently rises and drifts into focus from    */
/*  #papers. Scrolling glides horizontally through the repository      */
/*  cards along a soft depth arc while harmonic ribbons and drifting   */
/*  motes respond smoothly to scroll velocity and pointer movement.    */
/* ------------------------------------------------------------------ */
const STEP_VH = 68
const HOLD_END = 0.25
const MOTES = 84

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3)

function RepoCardContent({ repo, i, last, setBigNumRef, setBodyRef }) {
  return (
    <>
      <div className="repo-card-glow" aria-hidden="true" />
      <span ref={setBigNumRef} className="repo-bignum" aria-hidden="true">
        {String(i + 1).padStart(2, '0')}
      </span>
      <div ref={setBodyRef} className="repo-card-body">
        <div className="repo-tag">
          repo_{String(i + 1).padStart(3, '0')} · {repo.lang}
        </div>
        <h3 className="repo-title">
          <a
            href={repo.url}
            target="_blank"
            rel="noreferrer"
            data-cursor
            onClick={(e) => e.stopPropagation()}
          >
            {repo.name}
          </a>
        </h3>
        <p className="repo-note">{repo.note}</p>
        <div className="repo-actions">
          <a
            href={repo.url}
            target="_blank"
            rel="noreferrer"
            data-cursor
            className="repo-btn"
            onClick={(e) => e.stopPropagation()}
          >
            Open repo ↗
          </a>
          {last && (
            <a
              href="https://github.com/DawgyBey"
              target="_blank"
              rel="noreferrer"
              data-cursor
              className="repo-btn"
              onClick={(e) => e.stopPropagation()}
            >
              github.com/DawgyBey ↗
            </a>
          )}
        </div>
      </div>
    </>
  )
}

export default function Github() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const headRef = useRef(null)
  const deckRef = useRef(null)
  const hudRef = useRef(null)
  const cardRefs = useRef([])
  const bigNumRefs = useRef([])
  const bodyRefs = useRef([])
  const canvasRef = useRef(null)
  const barRef = useRef(null)

  const [reduced, setReduced] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  const scrollToRepo = useCallback((idx) => {
    const section = sectionRef.current
    if (!section) return
    const N = REPOS.length
    const totalUnits = N - 1 + HOLD_END
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight)
    const sectionTopDoc = window.scrollY + section.getBoundingClientRect().top
    const targetFrac = clamp(idx, 0, N - 1) / totalUnits
    window.scrollTo({
      top: sectionTopDoc + targetFrac * scrollable,
      behavior: 'smooth',
    })
  }, [])

  useEffect(() => {
    if (reduced) return
    const section = sectionRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!section || !stage || !canvas) return

    const N = REPOS.length
    const totalUnits = N - 1 + HOLD_END
    const g = canvas.getContext('2d')
    if (!g) return

    let W = stage.clientWidth || window.innerWidth
    let H = stage.clientHeight || window.innerHeight
    const syncSize = () => {
      W = stage.clientWidth || window.innerWidth
      H = stage.clientHeight || window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(W * dpr)
      canvas.height = Math.floor(H * dpr)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    syncSize()
    window.addEventListener('resize', syncSize)

    let visible = false
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
      },
      { rootMargin: '250px' },
    )
    io.observe(section)

    /* Ambient drifting motes */
    const motes = Array.from({ length: MOTES }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.5,
      a: 0.08 + Math.random() * 0.28,
      depth: 0.35 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      drift: (Math.random() - 0.5) * 0.012,
    }))

    /* Pointer tracking for gentle glow & parallax */
    let targetMx = 0
    let targetMy = 0
    let mx = 0
    let my = 0
    const onPointerMove = (e) => {
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      targetMx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
      targetMy = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1)
    }
    const onPointerLeave = () => {
      targetMx = 0
      targetMy = 0
    }
    stage.addEventListener('pointermove', onPointerMove, { passive: true })
    stage.addEventListener('pointerleave', onPointerLeave)

    let smoothIdx = -1
    let smoothArrive = -1
    let smoothLeave = 1
    let smoothVel = 0
    let lastActive = 0
    let raf = 0
    let last = performance.now()
    let time = 0

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const now = performance.now()
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!visible) return

      time += dt
      const vh = window.innerHeight || 1
      const r = section.getBoundingClientRect()
      const scrollable = Math.max(1, r.height - vh)

      /* Arrival as section scrolls up into viewport, exit as it leaves */
      const rawArrive = clamp(1 - r.top / (vh * 0.92), 0, 1)
      const rawLeave = clamp(r.bottom / (vh * 0.85), 0, 1)

      const frac = clamp(-r.top / scrollable, 0, 1)
      const targetIdx = clamp(frac * totalUnits, 0, N - 1)

      const damp = 1 - Math.exp(-dt * 6.2)
      smoothIdx = smoothIdx < 0 ? targetIdx : smoothIdx + (targetIdx - smoothIdx) * damp
      if (Math.abs(targetIdx - smoothIdx) < 1e-4) smoothIdx = targetIdx

      const arriveDamp = 1 - Math.exp(-dt * 7.5)
      smoothArrive = smoothArrive < 0 ? rawArrive : smoothArrive + (rawArrive - smoothArrive) * arriveDamp
      smoothLeave += (rawLeave - smoothLeave) * arriveDamp

      const vel = targetIdx - smoothIdx
      smoothVel += (vel - smoothVel) * (1 - Math.exp(-dt * 5))

      mx += (targetMx - mx) * (1 - Math.exp(-dt * 4.5))
      my += (targetMy - my) * (1 - Math.exp(-dt * 4.5))

      const arriveEase = easeOut(smoothArrive)

      /* Stage entrance choreography (natural action as you arrive) */
      if (headRef.current) {
        headRef.current.style.opacity = (0.2 + 0.8 * arriveEase).toFixed(3)
        headRef.current.style.transform = `translate3d(0, ${((1 - arriveEase) * 26).toFixed(1)}px, 0)`
      }
      if (deckRef.current) {
        deckRef.current.style.opacity = (0.12 + 0.88 * arriveEase).toFixed(3)
        deckRef.current.style.transform = `translate3d(${((1 - arriveEase) * 52).toFixed(1)}px, ${((1 - arriveEase) * 32).toFixed(1)}px, 0)`
      }
      if (hudRef.current) {
        hudRef.current.style.opacity = arriveEase.toFixed(3)
        hudRef.current.style.transform = `translate3d(0, ${((1 - arriveEase) * 18).toFixed(1)}px, 0)`
      }

      /* Depth-arc horizontal stream for repo cards */
      const stride = W < 760 ? W * 0.9 : Math.min(W * 0.72, 760)
      for (let i = 0; i < N; i++) {
        const card = cardRefs.current[i]
        if (!card) continue
        const d = i - smoothIdx
        const absD = Math.abs(d)

        if (absD > 1.75) {
          card.style.visibility = 'hidden'
          card.style.pointerEvents = 'none'
          continue
        }

        card.style.visibility = 'visible'
        card.style.pointerEvents = absD < 1.15 ? 'auto' : 'none'
        card.style.zIndex = String(Math.round(100 - absD * 20))

        const tx = d * stride
        const ty = Math.pow(Math.min(absD, 1.8), 1.6) * 26
        const scale = 1 - Math.min(absD, 1.6) * 0.11
        const ry = clamp(-d * 3.8, -6.5, 6.5)
        const rz = clamp(d * 0.75, -1.6, 1.6)
        const opacity = clamp(1 - Math.pow(absD, 1.35) * 0.62, 0, 1)
        const blur = Math.max(0, absD - 0.15) * 2.2

        card.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)}) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`
        card.style.opacity = opacity.toFixed(3)
        card.style.filter = blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : 'none'

        const isFocused = absD < 0.35
        if (isFocused) {
          card.style.setProperty('--gx', `${(50 + mx * 24).toFixed(1)}%`)
          card.style.setProperty('--gy', `${(50 + my * 24).toFixed(1)}%`)
        }

        const bigNum = bigNumRefs.current[i]
        if (bigNum) {
          const px = -d * 56 + (isFocused ? -mx * 10 : 0)
          const py = isFocused ? -my * 8 : 0
          bigNum.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`
        }

        const body = bodyRefs.current[i]
        if (body) {
          body.style.transform = `translate3d(${(-d * 14).toFixed(1)}px, 0, 0)`
        }
      }

      /* Ambient silk ribbons & drifting motes */
      const canvasAlpha = arriveEase * smoothLeave
      g.clearRect(0, 0, W, H)
      if (canvasAlpha > 0.01) {
        /* Soft focal horizon aura */
        const gx = W * 0.5 + mx * 45
        const gy = H * 0.52 + my * 30
        const aura = g.createRadialGradient(gx, gy, 0, gx, gy, Math.max(W, H) * 0.45)
        aura.addColorStop(0, `rgba(236, 234, 229, ${(0.048 * canvasAlpha).toFixed(4)})`)
        aura.addColorStop(0.55, `rgba(236, 234, 229, ${(0.015 * canvasAlpha).toFixed(4)})`)
        aura.addColorStop(1, 'rgba(236, 234, 229, 0)')
        g.fillStyle = aura
        g.fillRect(0, 0, W, H)

        /* Harmonic sine ribbons responding smoothly to scroll */
        const velBoost = Math.min(1.4, Math.abs(smoothVel) * 1.1)
        const ribbons = 4
        for (let l = 0; l < ribbons; l++) {
          const baseY = H * (0.36 + l * 0.095) + my * (8 + l * 4)
          const amp = (14 + l * 7) * (1 + velBoost * 0.55)
          const freq = 0.0022 + l * 0.00055
          const phase = time * (0.28 + l * 0.06) + smoothIdx * (0.95 + l * 0.22) + l * 1.4
          const alpha = (0.045 + (ribbons - l) * 0.018 + velBoost * 0.03) * canvasAlpha

          g.strokeStyle = `rgba(236, 234, 229, ${alpha.toFixed(4)})`
          g.lineWidth = l === 1 ? 1.2 : 0.85
          g.beginPath()
          const step = Math.max(18, Math.floor(W / 44))
          for (let x = 0; x <= W + step; x += step) {
            const wave =
              Math.sin(x * freq + phase) * amp +
              Math.cos(x * freq * 1.7 - phase * 0.65) * (amp * 0.35)
            const y = baseY + wave
            if (x === 0) g.moveTo(x, y)
            else g.lineTo(x, y)
          }
          g.stroke()
        }

        /* Drifting dust/constellation motes */
        for (const m of motes) {
          m.y = (m.y + m.drift * dt + 1) % 1
          const px = ((m.x - smoothIdx * 0.085 * m.depth) % 1 + 1) % 1
          const x = px * W + mx * 18 * m.depth
          const y = m.y * H + Math.sin(time * 0.6 + m.phase) * 8 + my * 14 * m.depth
          const twinkle = 0.65 + 0.35 * Math.sin(time * 1.1 + m.phase)
          const a = m.a * twinkle * canvasAlpha
          g.fillStyle = `rgba(236, 234, 229, ${a.toFixed(3)})`
          g.beginPath()
          g.arc(x, y, m.r, 0, Math.PI * 2)
          g.fill()
        }
      }

      const act = clamp(Math.round(smoothIdx), 0, N - 1)
      if (act !== lastActive) {
        lastActive = act
        setActive(act)
      }
      if (barRef.current) {
        barRef.current.style.width = `${(clamp(smoothIdx / (N - 1), 0, 1) * 100).toFixed(2)}%`
      }
    }

    tick()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', syncSize)
      stage.removeEventListener('pointermove', onPointerMove)
      stage.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [reduced])

  const totalUnits = REPOS.length - 1 + HOLD_END

  return (
    <section
      id="github"
      ref={sectionRef}
      className="repo-section scroll-mt-20"
      style={reduced ? undefined : { height: `calc(100vh + ${totalUnits * STEP_VH}vh)` }}
    >
      {reduced ? (
        <div className="mx-auto max-w-[1400px] px-5 py-24 md:px-10 md:py-32">
          <Reveal>
            <SectionHead index="05" label="Open Source" meta="@DawgyBey — synced" />
          </Reveal>
          <div className="grid gap-6 md:grid-cols-2">
            {REPOS.map((repo, i) => (
              <div key={repo.name} className="repo-card repo-card-active repo-card-static">
                <RepoCardContent repo={repo} i={i} last={i === REPOS.length - 1} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div ref={stageRef} className="sticky top-0 flex h-screen flex-col overflow-hidden">
          <canvas ref={canvasRef} className="repo-canvas" aria-hidden="true" />

          <div ref={headRef} className="repo-head">
            <Reveal>
              <SectionHead index="05" label="Open Source" meta="@DawgyBey — synced" />
            </Reveal>
          </div>

          <div ref={deckRef} className="repo-deck">
            {REPOS.map((repo, i) => {
              const isActive = i === active
              return (
                <article
                  key={repo.name}
                  ref={(el) => {
                    cardRefs.current[i] = el
                  }}
                  onClick={() => {
                    if (!isActive) scrollToRepo(i)
                  }}
                  aria-current={isActive ? 'true' : undefined}
                  className={`repo-card ${isActive ? 'repo-card-active' : 'repo-card-peek'}`}
                  style={{ visibility: i === 0 ? 'visible' : 'hidden' }}
                >
                  <RepoCardContent
                    repo={repo}
                    i={i}
                    last={i === REPOS.length - 1}
                    setBigNumRef={(el) => {
                      bigNumRefs.current[i] = el
                    }}
                    setBodyRef={(el) => {
                      bodyRefs.current[i] = el
                    }}
                  />
                </article>
              )
            })}
          </div>

          <div ref={hudRef} className="repo-hud-bottom">
            <span>
              REPO {String(active + 1).padStart(2, '0')} / {String(REPOS.length).padStart(2, '0')}
            </span>
            <div className="repo-dots" role="tablist" aria-label="Repositories">
              {REPOS.map((repo, i) => (
                <button
                  key={repo.name}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`View ${repo.name}`}
                  className={`repo-dot ${i === active ? 'repo-dot-active' : ''}`}
                  onClick={() => scrollToRepo(i)}
                />
              ))}
            </div>
            <div className="repo-progress-track" aria-hidden="true">
              <div ref={barRef} className="repo-progress-bar" />
            </div>
            <span className="repo-hud-hint">scroll ↓</span>
          </div>
        </div>
      )}
    </section>
  )
}