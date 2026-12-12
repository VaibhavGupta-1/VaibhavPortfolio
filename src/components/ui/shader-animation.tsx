"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

// A full-screen fragment shader is paid per pixel, so cap the density:
// at 3x DPR a phone would shade 9x the pixels of a 1x screen.
const MAX_PIXEL_RATIO = 1.5
// Previous speed was +0.05 per frame, tuned at 60 fps → 3.0 per second.
const TIME_UNITS_PER_SECOND = 3.0

export function ShaderAnimation() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const vertexShader = `
      void main() {
        gl_Position = vec4( position, 1.0 );
      }
    `

    const fragmentShader = `
      #define TWO_PI 6.2831853072
      #define PI 3.14159265359

      precision highp float;
      uniform vec2 resolution;
      uniform float time;

      void main(void) {
        vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);
        float t = time*0.05;
        float lineWidth = 0.002;

        vec3 color = vec3(0.0);
        for(int j = 0; j < 3; j++){
          for(int i=0; i < 5; i++){
            color[j] += lineWidth*float(i*i) / abs(fract(t - 0.01*float(j)+float(i)*0.01)*5.0 - length(uv) + mod(uv.x+uv.y, 0.2));
          }
        }

        gl_FragColor = vec4(color[0],color[1],color[2],1.0);
      }
    `

    const camera = new THREE.Camera()
    camera.position.z = 1

    const scene = new THREE.Scene()
    const geometry = new THREE.PlaneGeometry(2, 2)

    const uniforms = {
      time: { value: 1.0 },
      resolution: { value: new THREE.Vector2() },
    }

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
    })

    scene.add(new THREE.Mesh(geometry, material))

    // MSAA does nothing for a single full-screen quad; it only costs memory.
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: "low-power",
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO))
    container.appendChild(renderer.domElement)

    const resize = () => {
      renderer.setSize(container.clientWidth, container.clientHeight)
      uniforms.resolution.value.set(
        renderer.domElement.width,
        renderer.domElement.height
      )
      // Resizing clears the canvas; redraw if the loop isn't running.
      if (!animationId) renderFrame()
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

    let animationId = 0
    let lastTime = 0
    let inView = true

    const renderFrame = () => renderer.render(scene, camera)

    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)

    const tick = (now: number) => {
      // Advance by real elapsed time so speed doesn't depend on refresh rate.
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0
      lastTime = now
      uniforms.time.value += dt * TIME_UNITS_PER_SECOND
      renderFrame()
      animationId = requestAnimationFrame(tick)
    }

    const start = () => {
      if (animationId || !inView || reducedMotion.matches) return
      lastTime = 0
      animationId = requestAnimationFrame(tick)
    }

    const stop = () => {
      if (!animationId) return
      cancelAnimationFrame(animationId)
      animationId = 0
    }

    // Only animate while the intro is on screen; it otherwise kept rendering
    // full-screen for the whole visit after the user scrolled past it.
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) start()
      else stop()
    })
    intersectionObserver.observe(container)

    const onMotionPreferenceChange = () => {
      if (reducedMotion.matches) {
        stop()
        renderFrame()
      } else {
        start()
      }
    }
    reducedMotion.addEventListener("change", onMotionPreferenceChange)

    // Reduced motion: draw one still frame instead of animating.
    if (reducedMotion.matches) renderFrame()
    else start()

    return () => {
      stop()
      intersectionObserver.disconnect()
      resizeObserver.disconnect()
      reducedMotion.removeEventListener("change", onMotionPreferenceChange)
      container.removeChild(renderer.domElement)
      renderer.dispose()
      geometry.dispose()
      material.dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="w-full h-screen"
      style={{
        background: "#000",
        overflow: "hidden",
      }}
    />
  )
}
