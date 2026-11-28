import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const LOGS = [
  {
    id: '01',
    command: '> whoami',
    title: 'Computer science student',
    body: 'I started with the fundamentals and quickly found a passion for building software that is useful, thoughtful, and fun to use.',
  },
  {
    id: '02',
    command: '> current_focus --all',
    title: 'Web · Data · ML',
    body: 'Exploring web development, data science, and machine learning while strengthening my software engineering foundations through hands-on projects.',
  },
]

const SKILLS = [
  'C', 'HTML', 'CSS', 'JavaScript', 'React', 'Express', 'Python',
  'Java', 'AWS', 'Docker', 'Pandas', 'NumPy', 'Figma', 'Git',
]

const STATS = [
  { count: 4, pad: 2, suffix: '', label: 'Years learning' },
  { count: 12, pad: 2, suffix: '+', label: 'Projects built' },
  { count: 500, pad: 0, suffix: '+', label: 'GitHub commits' },
]

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export default function About() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const progressRef = useRef(null)
  const counterRef = useRef(null)
  const hudRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const panels = [...section.querySelectorAll('.about-panel')]

    /* ---------- panel reveal (blur + rise, same language as Timeline) ---------- */
    const counters = [...section.querySelectorAll('[data-count]')]
    const counterRaf = new Map()
    const runCounter = (el) => {
      cancelAnimationFrame(counterRaf.get(el))
      const target = +el.dataset.count
      const pad = +(el.dataset.pad || 0)
      const suffix = el.dataset.suffix || ''
      const t0 = performance.now()
      const step = (now) => {
        const p = Math.min((now - t0) / 1600, 1)
        const e = 1 - Math.pow(1 - p, 4)
        el.textContent = String(Math.round(target * e)).padStart(pad, '0') + suffix
        if (p < 1) counterRaf.set(el, requestAnimationFrame(step))
      }
      counterRaf.set(el, requestAnimationFrame(step))
    }

    const panelObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const on = entry.isIntersecting
          entry.target.classList.toggle('about-visible', on)
          if (on) entry.target.querySelectorAll('[data-count]').forEach(runCounter)
        })
      },
      { threshold: 0.35 },
    )
    panels.forEach((p) => panelObserver.observe(p))

    if (reduced) {
      section.classList.add('about-reduced')
      counters.forEach((el) => {
        el.textContent = String(el.dataset.count).padStart(+(el.dataset.pad || 0), '0') + (el.dataset.suffix || '')
      })
      return () => panelObserver.disconnect()
    }

    /* ---------- three.js scene ---------- */
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false })
    let renderer = null
    let scene = null
    let camera = null
    let core = null
    let shell = null
    let ring = null
    let ring2 = null
    let stars = null

    if (gl) {
      renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: false })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(window.innerWidth, window.innerHeight)
      renderer.setClearColor(0x0e0e0e, 1)

      scene = new THREE.Scene()
      scene.fog = new THREE.FogExp2(0x0e0e0e, 0.06)
      camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100)
      camera.position.set(0, 0, 9)

      const wire = (color, opacity) =>
        new THREE.MeshBasicMaterial({
          color, wireframe: true, transparent: true, opacity,
          blending: THREE.AdditiveBlending, depthWrite: false,
        })

      core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 2), wire(0xeceae5, 0.55))
      shell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), wire(0xbab6aa, 0.2))
      ring = new THREE.Mesh(
        new THREE.TorusGeometry(3.4, 0.012, 8, 160),
        new THREE.MeshBasicMaterial({ color: 0xeceae5, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }),
      )
      ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(4.3, 0.01, 8, 160),
        new THREE.MeshBasicMaterial({ color: 0xd8d5cc, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }),
      )
      scene.add(core, shell, ring, ring2)

      const count = 1100
      const pos = new Float32Array(count * 3)
      for (let i = 0; i < count; i++) {
        const r = 4 + Math.random() * 14
        const a = Math.random() * Math.PI * 2
        const b = Math.acos(2 * Math.random() - 1)
        pos[i * 3] = r * Math.sin(b) * Math.cos(a)
        pos[i * 3 + 1] = r * Math.sin(b) * Math.sin(a)
        pos[i * 3 + 2] = r * Math.cos(b) - 4
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      stars = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 0.05, color: 0xd8d5cc, transparent: true, opacity: 0.7,
          blending: THREE.AdditiveBlending, depthWrite: false,
        }),
      )
      scene.add(stars)
    } else {
      section.classList.add('about-no-webgl')
    }

    /* ---------- smooth scroll engine ---------- */
    const parallax = [...section.querySelectorAll('[data-depth]')].map((el) => ({
      el, depth: +el.dataset.depth, y: 0,
    }))
    const portrait = section.querySelector('.about-portrait-frame')
    const portraitImg = portrait?.querySelector('img')
    let portraitT = 0
    let objX = 0
    let dim = 1

    let target = window.scrollY
    let smooth = target
    let mouseX = 0
    let mouseY = 0
    let mx = 0
    let my = 0
    let visible = false
    let frame = 0

    const onScroll = () => { target = window.scrollY }
    const onMouse = (e) => {
      mouseX = e.clientX / window.innerWidth - 0.5
      mouseY = e.clientY / window.innerHeight - 0.5
    }
    const onResize = () => {
      if (!renderer) return
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('mousemove', onMouse, { passive: true })
    window.addEventListener('resize', onResize)

    const sectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        canvas.classList.toggle('about-canvas-active', visible)
        section.classList.toggle('about-active', visible)
      },
      { threshold: 0.03 },
    )
    sectionObserver.observe(section)

    const t0 = performance.now()
    const animate = () => {
      frame = requestAnimationFrame(animate)
      if (!visible) return

      const elapsed = (performance.now() - t0) / 1000
      smooth += (target - smooth) * 0.12
      const velocity = target - smooth
      mx += (mouseX - mx) * 0.06
      my += (mouseY - my) * 0.06

      const dist = Math.max(1, section.offsetHeight - window.innerHeight)
      const p = clamp((smooth - section.offsetTop) / dist, 0, 1)
      const vh = window.innerHeight

      /* parallax layers: lerped so they glide instead of snapping */
      parallax.forEach((item) => {
        const r = item.el.getBoundingClientRect()
        const wanted = (r.top + r.height / 2 - item.y - vh / 2) * item.depth * -1
        item.y += (wanted - item.y) * 0.1
        item.el.style.transform = `translate3d(0, ${item.y.toFixed(2)}px, 0)`
      })

      /* portrait: clip-path opens with scroll, image zooms out */
      if (portrait) {
        const r = portrait.getBoundingClientRect()
        const wanted = clamp((vh * 0.95 - r.top) / (vh * 0.7), 0, 1)
        portraitT += (wanted - portraitT) * 0.1
        const e = 1 - Math.pow(1 - portraitT, 3)
        const iy = 38 * (1 - e)
        const ix = 26 * (1 - e)
        portrait.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}%)`
        if (portraitImg) portraitImg.style.transform = `scale(${(1.3 - 0.28 * e).toFixed(3)})`
      }

      if (renderer) {
        core.rotation.y = p * Math.PI * 3 + elapsed * 0.12
        core.rotation.x = p * 1.6 + elapsed * 0.05
        shell.rotation.y = -p * Math.PI * 2 - elapsed * 0.07
        shell.rotation.z = p * 1.2
        ring.rotation.x = Math.PI / 2.6 + p * 2.4
        ring.rotation.y = elapsed * 0.1
        ring2.rotation.x = Math.PI / 1.9 - p * 1.8
        ring2.rotation.z = elapsed * 0.08

        /* keep the object on the opposite side of the active text, dim it behind centred content */
        let side = 0
        let best = Infinity
        panels.forEach((pn) => {
          const r = pn.getBoundingClientRect()
          const d = Math.abs(r.top + r.height / 2 - vh / 2)
          if (d < best) { best = d; side = +(pn.dataset.side || 0) }
        })
        const narrow = window.innerWidth < 760
        const wantX = narrow || side === 0 ? 0 : -side * 3.4
        const wantDim = narrow || side === 0 ? 1 : 0
        objX += (wantX - objX) * 0.06
        dim += (wantDim - dim) * 0.06
        const sy = Math.cos(p * Math.PI * 3) * 0.5
        ;[core, shell, ring, ring2].forEach((m) => m.position.set(objX, sy, -dim * 3.5))
        core.material.opacity = 0.55 - 0.3 * dim
        shell.material.opacity = 0.2 - 0.12 * dim
        ring.material.opacity = 0.35 - 0.2 * dim
        ring2.material.opacity = 0.18 - 0.1 * dim
        const s = 1 + Math.sin(elapsed * 1.4) * 0.03 + Math.sin(p * Math.PI) * 0.18
        core.scale.setScalar(s)

        stars.rotation.y = p * 1.4 + elapsed * 0.01
        stars.rotation.x = p * 0.5
        stars.material.opacity = 0.65 + Math.min(Math.abs(velocity) * 0.02, 0.3)

        camera.position.x = mx * 0.8
        camera.position.y = -my * 0.6
        camera.position.z = 9 - Math.sin(p * Math.PI) * 2.2
        camera.rotation.z = velocity * 0.00014
        camera.lookAt(0, 0, 0)
        renderer.render(scene, camera)
      }

      if (progressRef.current) progressRef.current.style.width = `${p * 100}%`
      if (counterRef.current) {
        counterRef.current.textContent = `LOG ${String(Math.min(6, Math.floor(p * 6.999))).padStart(2, '0')} / 06`
      }
      if (hudRef.current) hudRef.current.textContent = Math.abs(velocity) > 2 ? 'SCANNING' : 'IDENTITY ACTIVE'
    }
    animate()

    return () => {
      cancelAnimationFrame(frame)
      counterRaf.forEach((id) => cancelAnimationFrame(id))
      sectionObserver.disconnect()
      panelObserver.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('resize', onResize)
      if (scene) {
        scene.traverse((o) => {
          if (o.geometry) o.geometry.dispose()
          if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose())
        })
      }
      if (renderer) renderer.dispose()
    }
  }, [])

  return (
    <section
      id="about"
      ref={sectionRef}
      className="about-section relative scroll-mt-20 bg-[#0e0e0e] text-[#eceae5]"
    >
      <canvas ref={canvasRef} className="about-canvas" aria-hidden="true" />
      <div className="about-vignette" aria-hidden="true" />

      <div className="about-hud">
        <div><strong>SULAVNEPAL</strong> · SYSTEM.IDENTITY</div>
        <div ref={hudRef}>INITIALIZING…</div>
      </div>

      <div className="about-progress">
        <span ref={counterRef}>LOG 00 / 06</span>
        <div className="about-progress-track"><div ref={progressRef} className="about-progress-bar" /></div>
        <span>01 // ABOUT</span>
      </div>

      <div className="relative z-10">
        {/* intro */}
        <div className="about-panel about-panel-center" data-side="0">
          <div className="about-block about-intro">
            <div className="about-kicker">01 // About — system.identity</div>
            <h2 className="about-title">
              Hello,<br /><em>I&apos;m Sulav.</em>
            </h2>
            <div className="about-hint">Scroll to decode</div>
          </div>
        </div>

        {/* logs */}
        {LOGS.map((log, i) => (
          <div className={`about-panel ${i % 2 === 1 ? 'about-panel-right' : ''}`} data-side={i % 2 === 1 ? 1 : -1} key={log.id}>
            <div className="about-block">
              <span className="about-number" data-depth="0.12">{log.id}</span>
              <div className="about-tag">log_{log.id} · {log.command}</div>
              <h3>{log.title}</h3>
              <p>{log.body}</p>
            </div>
          </div>
        ))}

        {/* toolkit */}
        <div className="about-panel" data-side="-1">
          <div className="about-block about-block-wide">
            <span className="about-number" data-depth="0.12">03</span>
            <div className="about-tag">log_03 · &gt; ls ./toolkit/</div>
            <h3>Toolkit</h3>
            <div className="about-chips">
              {SKILLS.map((skill, i) => (
                <span key={skill} style={{ '--i': i }}>{skill}</span>
              ))}
            </div>
          </div>
        </div>

        {/* portrait */}
        <div className="about-panel about-panel-portrait" data-side="0">
          <div className="about-portrait-grid">
            <div data-depth="0.04">
            <figure className="about-block about-portrait-card">
              <div className="about-portrait-frame">
                <img src="/me.jpg" alt="Portrait of Sulav Nepal" />
                <span className="about-corner about-corner-tl" />
                <span className="about-corner about-corner-tr" />
                <span className="about-corner about-corner-bl" />
                <span className="about-corner about-corner-br" />
                <span className="about-coordinate">27.7172° N / 85.3240° E</span>
              </div>
              <figcaption>04 // RUNTIME PORTRAIT — KATHMANDU, NEPAL</figcaption>
            </figure>
            </div>
            <div data-depth="-0.06">
            <aside className="about-block about-portrait-copy">
              <p className="about-manifesto">
                Building clean web apps,<br />learning machines<br />that <em>learn.</em>
              </p>
              <dl>
                <div><dt>LOC</dt><dd>Kathmandu, Nepal</dd></div>
                <div><dt>FOCUS</dt><dd>Software · Data · ML</dd></div>
                <div><dt>STATUS</dt><dd>Open to internships &amp; junior roles</dd></div>
                <div><dt>GITHUB</dt><dd>@DawgyBey · synced</dd></div>
              </dl>
            </aside>
            </div>
          </div>
        </div>

        {/* telemetry */}
        <div className="about-panel about-panel-center" data-side="0">
          <div className="about-block about-block-full">
            <div className="about-kicker">05 // Telemetry</div>
            <div className="about-stats">
              {STATS.map((s) => (
                <div className="about-stat" key={s.label}>
                  <strong data-count={s.count} data-pad={s.pad} data-suffix={s.suffix}>
                    {String(0).padStart(s.pad, '0')}
                  </strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* transmission */}
        <div className="about-panel about-panel-center" data-side="0">
          <div className="about-block about-intro">
            <div className="about-kicker">06 // Transmission — initiate contact</div>
            <a href="#contact" className="about-cta" data-cursor>
              <span>Let&apos;s build<br /><em>something.</em></span>
              <b aria-hidden="true">↗</b>
            </a>
            <p className="about-note">Curious mind. Open tabs. Always learning.</p>
          </div>
        </div>
      </div>
    </section>
  )
}