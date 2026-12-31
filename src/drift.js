// Lets a scene move a little: the camera drifts, near things pass in front of far ones, dust floats in the light and the
// lamps breathe. It needs the picture and a small grey picture of the distances (white is near). Where that is not
// possible the picture just stays as it is.
import { reducedMotion } from './util.js';

const CORNERS = 'attribute vec2 p; varying vec2 at; void main() { at = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const PICTURE = `precision highp float;
varying vec2 at; uniform sampler2D pic, near; uniform vec2 move; uniform float t, wide, zoom;
float dice(float n) { return fract(sin(n * 78.233) * 43758.5453); }
void main() {
  vec2 q = (at - .5) * zoom + .5;
  // From the camera into the scene, until something is in the way.
  float d = 1., s = 1. / 22.;
  for (int i = 0; i < 22; i++) { if (texture2D(near, q + move * (d - .5)).r >= d) break; d -= s; }
  for (int i = 0; i < 4; i++) { s *= .5; d += texture2D(near, q + move * (d - .5)).r >= d ? s : -s; }
  vec2 p = q + move * (d - .5);
  vec3 c = texture2D(pic, p).rgb;
  float light = max(c.r, max(c.g, c.b));
  c *= 1. + .045 * smoothstep(.84, 1., light) * sin(t * 1.3 + p.x * 11.);
  for (int i = 0; i < 14; i++) {
    float n = float(i) + 1., deep = dice(n + 9.), r = mix(.0012, .0042, deep * deep);
    vec2 o = vec2(fract(dice(n) + t * mix(.002, .008, dice(n + 3.))), fract(dice(n + 5.) + t * mix(.003, .010, dice(n + 7.))));
    o.x += .012 * sin(t * .5 + n); o += move * (deep - .2);
    float a = smoothstep(r, 0., length((at - o) * vec2(1., wide)));
    c += vec3(1., .82, .58) * a * .5 * smoothstep(.12, .6, light) * (.55 + .45 * sin(t * .8 + n * 2.));
  }
  gl_FragColor = vec4(c, 1.);
}`;

function program(gl) {
  const g = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, CORNERS], [gl.FRAGMENT_SHADER, PICTURE]]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(g, s);
  }
  gl.linkProgram(g);
  return gl.getProgramParameter(g, gl.LINK_STATUS) ? g : null;
}
function texture(gl, unit, img) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
}

let slow = false; // a machine that draws this too slowly keeps the still pictures
// Lays the moving picture over `img` in `box`, once the distances have arrived. Gives back a function that ends it.
export function drift(box, img, distances) {
  if (slow || reducedMotion() || !window.WebGLRenderingContext) return () => {};
  const map = new Image(), aim = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, over = false, gl = null, last = 0, drawn = 0, spent = 0, end = () => {};
  const point = (e) => { if (e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; } };
  const stop = () => {
    over = true;
    cancelAnimationFrame(frame);
    removeEventListener('pointermove', point);
    calm.removeEventListener('change', end);
    const lose = gl && gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext(); // a phone allows only a few of these at a time
    gl = null;
  };
  map.onload = () => {
    if (over || calm.matches || !box.isConnected || !box.clientWidth || !img.naturalWidth) return; // in a very small window the picture is hidden
    // The picture fills its box, so it can be wider than what one sees of it.
    const shown = Math.max(box.clientWidth, box.clientHeight * img.naturalWidth / img.naturalHeight);
    const c = document.createElement('canvas'), w = Math.min(img.naturalWidth, Math.round(shown * Math.min(2, window.devicePixelRatio || 1)));
    c.width = w;
    c.height = Math.round(w * img.naturalHeight / img.naturalWidth);
    c.setAttribute('aria-hidden', 'true');
    end = () => { stop(); c.remove(); }; // back to the still picture
    try {
      gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      const g = gl && program(gl);
      if (!g) return stop();
      gl.useProgram(g);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const corner = gl.getAttribLocation(g, 'p');
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      texture(gl, 0, img);
      texture(gl, 1, map);
      const u = (name) => gl.getUniformLocation(g, name), move = u('move'), t = u('t'), zoom = u('zoom');
      gl.uniform1i(u('pic'), 0);
      gl.uniform1i(u('near'), 1);
      gl.uniform1f(u('wide'), c.height / c.width);
      const start = performance.now();
      const draw = (at) => {
        if (over) return;
        if (!c.isConnected && drawn) { stop(); return; }
        frame = requestAnimationFrame(draw);
        if (at - last < 30) return; // 30 pictures a second are enough
        if (drawn > 3) spent += Math.min(250, at - last); // a look at another tab is not slowness
        last = at;
        if ((++drawn === 13 && spent > 10 * 140) || (drawn === 34 && spent > 30 * 75)) { slow = true; end(); return; }
        const s = Math.max(0, at - start) / 1000, x = Math.min(1, s / 4), soft = x * x * (3 - 2 * x); // it begins exactly as the picture stands
        now.x += (aim.x - now.x) * 0.06;
        now.y += (aim.y - now.y) * 0.06;
        gl.uniform2f(move, soft * (0.023 * Math.sin(s * 0.42) - 0.024 * now.x), soft * (0.009 * Math.sin(s * 0.31) + 0.013 * now.y));
        gl.uniform1f(zoom, 1 - 0.04 * soft);
        gl.uniform1f(t, s);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      c.addEventListener('webglcontextlost', () => { if (!over) end(); });
      calm.addEventListener('change', end);
      box.append(c);
      addEventListener('pointermove', point, { passive: true });
      frame = requestAnimationFrame((at) => { draw(at); c.classList.add('in'); });
    } catch (e) { end(); }
  };
  map.src = distances;
  return stop;
}
