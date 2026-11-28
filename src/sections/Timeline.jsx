import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const STEPS = [
  {
    year: '2022', title: 'Intro to C programming', tag: 'epoch_00',
    body: 'Learned fundamental concepts — variables, loops, conditional logic, and memory allocation. Where it all started.',
    details: ['Variables and control flow', 'Functions and pointers', 'Memory allocation and data structures'],
  },
  {
    year: '2023', title: 'HTML, CSS, JavaScript', tag: 'epoch_01',
    body: 'Started building dynamic web pages through DOM manipulation, responsive layouts, and thoughtful CSS styling.',
    details: ['Semantic HTML and modern CSS', 'Responsive layouts and animations', 'JavaScript and DOM manipulation'],
  },
  {
    year: '2024', title: 'Python foundations', tag: 'epoch_02',
    body: 'Used Python to explore automation, algorithms, and practical command-line applications.',
    details: ['Python syntax and collections', 'Sorting and searching algorithms', 'Automation scripts and CLI applications'],
  },
  {
    year: '2025', title: 'React · Express · Full-stack', tag: 'epoch_03',
    body: 'Moved from static interfaces to complete applications, learning React on the frontend and Express on the backend.',
    details: ['React components, hooks, and state', 'REST APIs with Express and Node.js', 'UI/UX hierarchy and Figma wireframing'],
  },
  {
    year: '2026', title: 'Cloud · Containers · Deeper languages', tag: 'epoch_04',
    body: 'Currently learning AWS and Docker while building toward intermediate Python, object-oriented Java, and data science.',
    details: ['AWS services and cloud fundamentals', 'Docker containers and deployment workflows', 'Intermediate Python and object-oriented programming', 'Java fundamentals and Pandas / NumPy'],
  },
]

export default function Timeline() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const progressRef = useRef(null)
  const counterRef = useRef(null)
  const hudRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    if (!canvas || !section) return

    const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
    if (!context) {
      section.classList.add('timeline-no-webgl')
      return () => section.classList.remove('timeline-no-webgl')
    }

    const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setClearColor(0x0e0e0e, 1)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0e0e0e, 0.055)
    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 100)

    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 8), new THREE.Vector3(-2.6, 0.5, 0),
      new THREE.Vector3(2.8, -0.7, -9), new THREE.Vector3(-2.2, 0.9, -18),
      new THREE.Vector3(2.6, -0.4, -27), new THREE.Vector3(0, 0.3, -36),
      new THREE.Vector3(0, 0.6, -44),
    ])
    const look = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(-3.6, 0.5, -3),
      new THREE.Vector3(3.8, -0.7, -12), new THREE.Vector3(-3.2, 0.9, -21),
      new THREE.Vector3(3.6, -0.4, -30), new THREE.Vector3(0, 0.3, -39),
      new THREE.Vector3(0, 0.6, -47),
    ])

    const nodePositions = [
      new THREE.Vector3(-3.6, 0.5, -3), new THREE.Vector3(3.8, -0.7, -12),
      new THREE.Vector3(-3.2, 0.9, -21), new THREE.Vector3(3.6, -0.4, -30),
      new THREE.Vector3(0, 0.3, -39),
    ]
    const colors = [0xeceae5, 0xd8d5cc, 0xeceae5, 0xbab6aa, 0xeceae5]
    const nodes = []

    nodePositions.forEach((position, i) => {
      const material = new THREE.MeshBasicMaterial({
        color: colors[i], transparent: true, opacity: 0.9,
        wireframe: true, blending: THREE.AdditiveBlending,
      })
      const node = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 2), material)
      node.position.copy(position)
      scene.add(node)
      nodes.push(node)

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.82, 0.86, 64),
        new THREE.MeshBasicMaterial({ color: colors[i], transparent: true, opacity: 0.28, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
      )
      ring.position.copy(position)
      scene.add(ring)
      node.userData.ring = ring
    })

    const ribbon = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(path.getPoints(240)),
      new THREE.LineBasicMaterial({ color: 0xeceae5, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending }),
    )
    scene.add(ribbon)

    const count = 1400
    const positions = new Float32Array(count * 3)
    const particleColors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const point = path.getPoint(Math.random())
      positions[i * 3] = point.x + (Math.random() - 0.5) * 7
      positions[i * 3 + 1] = point.y + (Math.random() - 0.5) * 7
      positions[i * 3 + 2] = point.z + (Math.random() - 0.5) * 7
      const color = new THREE.Color().setRGB(0.72 + Math.random() * 0.20, 0.71 + Math.random() * 0.20, 0.66 + Math.random() * 0.20)
      particleColors[i * 3] = color.r
      particleColors[i * 3 + 1] = color.g
      particleColors[i * 3 + 2] = color.b
    }
    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3))
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.055, vertexColors: true, transparent: true, opacity: 0.75,
      blending: THREE.AdditiveBlending, depthWrite: false,
    })
    scene.add(new THREE.Points(particleGeometry, particleMaterial))

    let targetScroll = 0
    let smoothScroll = 0
    let mouseX = 0
    let mouseY = 0
    let frame = 0
    let isVisible = false

    const onMouseMove = (event) => {
      mouseX = event.clientX / window.innerWidth - 0.5
      mouseY = event.clientY / window.innerHeight - 0.5
    }
    const onScroll = () => { targetScroll = window.scrollY }
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    const sectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      canvas.classList.toggle('timeline-canvas-active', isVisible)
      section.classList.toggle('timeline-active', isVisible)
    }, { threshold: 0.03 })
    sectionObserver.observe(section)

    const panels = section.querySelectorAll('.timeline-panel')
    const panelObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('timeline-visible')
        else entry.target.classList.remove('timeline-visible')
      })
    }, { threshold: 0.45 })
    panels.forEach((panel) => panelObserver.observe(panel))

    const startTime = performance.now()
    const camPos = new THREE.Vector3()
    const lookPos = new THREE.Vector3()

    const animate = () => {
      frame = requestAnimationFrame(animate)
      if (!isVisible) return

      const elapsed = (performance.now() - startTime) / 1000
      smoothScroll += (targetScroll - smoothScroll) * 0.12
      const velocity = targetScroll - smoothScroll
      const sectionTop = section.offsetTop
      const distance = Math.max(1, section.offsetHeight - window.innerHeight)
      const progress = THREE.MathUtils.clamp((smoothScroll - sectionTop) / distance, 0, 1)

      path.getPointAt(progress, camPos)
      look.getPointAt(progress, lookPos)
      camPos.x += mouseX * 0.35 + Math.sin(elapsed * 0.4) * 0.05
      camPos.y += -mouseY * 0.25 + Math.cos(elapsed * 0.3) * 0.05
      camera.position.copy(camPos)
      camera.lookAt(lookPos)
      camera.rotation.z += Math.sin(elapsed * 0.25) * 0.012 + velocity * 0.00012

      nodes.forEach((node, i) => {
        const scale = 1 + Math.sin(elapsed * 1.6 + i) * 0.08
        node.scale.setScalar(scale)
        const ring = node.userData.ring
        ring.lookAt(camera.position)
        ring.scale.setScalar(1 + Math.sin(elapsed * 1.2 + i * 2) * 0.15)
      })

      particleMaterial.opacity = 0.75 + Math.min(Math.abs(velocity) * 0.02, 0.25)
      if (progressRef.current) progressRef.current.style.width = `${progress * 100}%`
      if (counterRef.current) {
        const epoch = Math.min(5, Math.floor(progress * 6.999))
        counterRef.current.textContent = `EPOCH 0${epoch} / 05`
      }
      if (hudRef.current) hudRef.current.textContent = Math.abs(velocity) > 2 ? 'SCANNING' : 'TIMELINE ACTIVE'

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frame)
      sectionObserver.disconnect()
      panelObserver.disconnect()
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose()
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      renderer.dispose()
    }
  }, [])

  return (
    <section id="timeline" ref={sectionRef} className="timeline-section relative scroll-mt-20 bg-[#0e0e0e] text-[#eceae5]">
      <canvas ref={canvasRef} className="timeline-canvas" aria-hidden="true" />
      <div className="timeline-vignette" aria-hidden="true" />

      <div className="timeline-hud">
        <div><strong>SULAVNEPAL</strong> · TRAINING_LOG.EXE</div>
        <div ref={hudRef}>INITIALIZING…</div>
      </div>

      <div className="timeline-progress">
        <span ref={counterRef}>EPOCH 00 / 05</span>
        <div className="timeline-progress-track"><div ref={progressRef} className="timeline-progress-bar" /></div>
        <span>2022 → 2026</span>
      </div>

      <div className="relative z-10">
        <div className="timeline-panel timeline-panel-center">
          <div className="timeline-epoch timeline-intro">
            <div className="timeline-kicker">02 // Training Log — 2022 → present</div>
            <h2 className="timeline-intro-title">Skills,<br /><em>over time.</em></h2>
            <div className="timeline-scroll-hint">Scroll to travel</div>
          </div>
        </div>

        {STEPS.map((step, i) => (
          <div className={`timeline-panel ${i % 2 === 1 ? 'timeline-panel-right' : ''}`} key={step.year}>
            <div className="timeline-epoch" tabIndex={0}>
              <span className="timeline-number">{String(i + 1).padStart(2, '0')}</span>
              <div className="timeline-tag">{step.tag} · {step.year}</div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              <div className="timeline-details">
                {step.details.map((detail) => <span key={detail}>{detail}</span>)}
              </div>
            </div>
          </div>
        ))}

        <div className="timeline-panel timeline-panel-center">
          <div className="timeline-epoch timeline-intro">
            <div className="timeline-kicker">End of log</div>
            <h2 className="timeline-intro-title">Next epoch:<br /><em>loading…</em></h2>
          </div>
        </div>
      </div>

    </section>
  )
}
