import { fragmentShader, vertexShader } from './shaders';

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Shader unavailable');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Shader unsupported');
  return shader;
}

export function attachGlass(image: HTMLImageElement, caption: HTMLElement) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', {
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return;

  try {
    const program = gl.createProgram();
    if (!program) throw new Error('Renderer unavailable');
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Program unsupported');
    gl.useProgram(program);

    // Four corners: clip-space x, y and image-space u, v (origin at top left).
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, 1, 0, 0,  -1, -1, 0, 1,
       1, 1, 1, 0,   1, -1, 1, 1,
    ]), gl.STATIC_DRAW);
    for (const [index, name] of ['a_position', 'a_texcoord'].entries()) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 16, index * 8);
    }

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const settings = {
      u_blurRadius: 3, u_warp: 0, u_edgeIntensity: 0.01, u_rimIntensity: 0.05,
      u_baseIntensity: 0.01, u_edgeDistance: 0.15, u_rimDistance: 0.8,
      u_baseDistance: 0.1, u_cornerBoost: 0.02, u_rippleEffect: 0.1, u_tintOpacity: 0.2,
    };
    for (const [name, value] of Object.entries(settings)) {
      gl.uniform1f(gl.getUniformLocation(program, name), value);
    }
    const resolution = gl.getUniformLocation(program, 'u_resolution');
    const textureSize = gl.getUniformLocation(program, 'u_textureSize');
    const containerPosition = gl.getUniformLocation(program, 'u_containerPosition');
    const borderRadius = gl.getUniformLocation(program, 'u_borderRadius');

    // Both elements share a positioned print. Layout coordinates stay stable if
    // that print is rotated, scrolled or moved by another part of the page.
    function paint() {
      if (!gl || !caption.clientWidth || !caption.clientHeight) return;
      const scale = Math.max(image.clientWidth / image.naturalWidth, image.clientHeight / image.naturalHeight);
      const textureWidth = image.naturalWidth * scale;
      const textureHeight = image.naturalHeight * scale;
      const imageStyle = getComputedStyle(image);
      const [xPercent, yPercent] = imageStyle.objectPosition.split(' ').map(parseFloat);
      const cropX = (textureWidth - image.clientWidth) * xPercent / 100;
      const cropY = (textureHeight - image.clientHeight) * yPercent / 100;
      const width = caption.clientWidth;
      const height = caption.clientHeight;

      canvas.width = width;
      canvas.height = height;
      canvas.style.filter = imageStyle.filter;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolution, width, height);
      gl.uniform2f(textureSize, textureWidth, textureHeight);
      gl.uniform2f(containerPosition,
        cropX + caption.offsetLeft + caption.clientLeft - image.offsetLeft + width / 2,
        cropY + caption.offsetTop + caption.clientTop - image.offsetTop + height / 2);
      const radius = parseFloat(getComputedStyle(caption).borderTopLeftRadius);
      gl.uniform1f(borderRadius, Math.min(radius, width / 2, height / 2));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'portrait-refraction';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;pointer-events:none;z-index:-1;opacity:.35';
    const observer = new ResizeObserver(paint);
    canvas.addEventListener('webglcontextlost', () => {
      observer.disconnect();
      canvas.remove();
    }, { once: true });
    paint();
    caption.prepend(canvas);
    observer.observe(image);
    observer.observe(caption);
  } catch {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  }
}
