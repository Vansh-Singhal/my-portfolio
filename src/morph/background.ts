// The moving gradient behind everything. It is drawn on the graphics card at a fraction of the
// screen's resolution (it is all blur anyway) and blends from one section's lights to the next.

import { css, mix, toRgb, type RGB } from '../theme/color'
import type { Glow, Theme } from '../theme/themes'
import { TOUCH } from './device'
import { clamp, ease, lerp } from './geometry'

const SHRINK = TOUCH ? 6 : 3

const VERTEX = `
attribute vec2 corner;
varying vec2 uv;
void main() {
  uv = vec2(corner.x * .5 + .5, .5 - corner.y * .5);
  gl_Position = vec4(corner, 0., 1.);
}`

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform vec3 ground, colorA, colorB;
uniform vec4 glowA, glowB;   // x, y, size, strength
uniform float aspect, time, beside, wide;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec2 scale = vec2(aspect, 1.), p = uv * scale;
  vec2 bend = vec2(noise(p * 1.5 + time), noise(p * 1.5 + 7. - time * .8)) - .5;
  vec2 q = p + bend * .62;
  float ripple = noise(q * 2.1 + bend * 2. + time * .5);
  float a = length(q - glowA.xy * scale) / glowA.z;
  float b = length(q - glowB.xy * scale) / glowB.z;
  float lightA = exp(-a * a * 1.5) * glowA.w * (.62 + .6 * ripple);
  float lightB = exp(-b * b * 1.5) * glowB.w * (.8 + .4 * ripple);
  // stay dim behind the text, which is on the left, or on top when stacked
  float clear = max(beside > .5 ? smoothstep(.34, .62, uv.x) : smoothstep(.3, .6, uv.y), wide);
  vec3 color = mix(ground, colorA, clamp(lightA * mix(.3, 1., clear), 0., 1.));
  color = mix(color, colorB, clamp(lightB * mix(.25, 1., clear), 0., 1.));
  color += (hash(gl_FragCoord.xy + time) - .5) / 110.;
  gl_FragColor = vec4(color, 1.);
}`

const UNIFORMS = ['ground', 'colorA', 'colorB', 'glowA', 'glowB', 'aspect', 'time', 'beside', 'wide'] as const
type Uniforms = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>

function start(gl: WebGLRenderingContext): Uniforms | null {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  return Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Uniforms
}

const blendGlow = (a: Glow, b: Glow, t: number) => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  size: lerp(a.size, b.size, t),
  strength: lerp(a.strength, b.strength, t),
})

export interface BackgroundFrame {
  section: number
  morph: number
  time: number
  width: number
  height: number
  stacked: boolean
}

export class Background {
  private canvas: HTMLCanvasElement
  private gl: WebGLRenderingContext | null
  private uniforms: Uniforms | null = null

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    // the buffer is kept so that view transitions can take a picture of it
    this.gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true })
    if (this.gl) this.uniforms = start(this.gl)
    if (!this.uniforms) this.gl = null
    canvas.addEventListener('webglcontextlost', () => (this.gl = null))
  }

  /** Falls back to two plain radial gradients on the other canvas when there is no WebGL. */
  draw(frame: BackgroundFrame, theme: Theme, fallback: CanvasRenderingContext2D) {
    const { section, morph, width, height } = frame
    const next = Math.min(theme.grounds.length - 1, section + 1)
    const t = ease(morph)
    const color = (tone: Glow['tone']) => toRgb(theme.swatches[tone].color)
    const ground = mix(
      color(theme.grounds[section]),
      color(theme.grounds[next]),
      ease(clamp((morph - 0.18) / 0.64)),
    )
    const lights = [0, 1].map((i) => {
      const from = theme.glows[section][i]
      const to = theme.glows[next][i]
      return { color: mix(color(from.tone), color(to.tone), t), ...blendGlow(from, to, t) }
    })

    const { gl, uniforms, canvas } = this
    if (!gl || !uniforms) {
      fallback.fillStyle = css(ground)
      fallback.fillRect(0, 0, width, height)
      for (const light of lights) {
        const x = light.x * width
        const y = light.y * height
        const gradient = fallback.createRadialGradient(x, y, 0, x, y, light.size * height * 1.3)
        gradient.addColorStop(0, css(light.color, light.strength * 0.8))
        gradient.addColorStop(1, css(light.color, 0))
        fallback.fillStyle = gradient
        fallback.fillRect(0, 0, width, height)
      }
      return
    }

    const w = Math.max(2, Math.round(width / SHRINK))
    const h = Math.max(2, Math.round(height / SHRINK))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
    const unit = (c: RGB) => c.map((v) => v / 255)
    const [a, b] = lights
    gl.uniform3fv(uniforms.ground, unit(ground))
    gl.uniform3fv(uniforms.colorA, unit(a.color))
    gl.uniform3fv(uniforms.colorB, unit(b.color))
    gl.uniform4f(uniforms.glowA, a.x, a.y, a.size, a.strength)
    gl.uniform4f(uniforms.glowB, b.x, b.y, b.size, b.strength)
    gl.uniform1f(uniforms.aspect, width / height)
    gl.uniform1f(uniforms.time, frame.time / 16000 + 3)
    gl.uniform1f(uniforms.beside, frame.stacked ? 0 : 1)
    // the project grid covers the whole width, so there the light may too
    gl.uniform1f(uniforms.wide, section === 1 ? t : section === 2 ? 1 - t : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
