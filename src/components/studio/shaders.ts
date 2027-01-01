// The plane is flat. Bend the sampling coordinates with the gesture and
// light the gilt ridges where the glass crosses the print.
export const vertexShader = `
  varying vec2 vPlane;
  void main() {
    vPlane = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function getFragmentShaders() {
  const horizontal = `
    float cropX = (uMeshSize.x / uMeshSize.y) / (uImgSize.x / uImgSize.y);
    vec2 pos = vec2(0.5 + (uv.x - 0.5) * cropX, uv.y);
  `;

  const vertical = `
    float cropY = (uMeshSize.y / uMeshSize.x) / (uImgSize.y / uImgSize.x);
    vec2 pos = vec2(uv.x, 0.5 + (uv.y - 0.5) * cropY);
  `;

  function buildShader(fragmentSnippet: string) {
    return `
      precision highp float;
      uniform sampler2D uTexture;
      uniform float uAlpha;
      uniform vec2 uReveal;
      uniform vec2 uMeshSize;
      uniform vec2 uImgSize;
      varying vec2 vPlane;
      uniform vec2 uOffset;

      void main() {
        vec2 bow = 4.0 * vPlane.yx * (1.0 - vPlane.yx);
        vec2 uv = vPlane + bow * uOffset * 0.12;
        ${fragmentSnippet}
        vec3 color = texture2D(uTexture, pos).rgb;
        // Match the 115 degree mask on the HTML picture.
        float axis = dot(vPlane - 0.5, vec2(0.682, -0.318));
        float edge = 0.5 + axis * uReveal.x - uReveal.y;
        float light = smoothstep(-0.055, 0.055, edge);
        // Sample once. Local contrast favours folded edges over flat washes.
        float ridge = smoothstep(0.025, 0.20, fwidth(color.g));
        float gilt = smoothstep(0.04, 0.26, color.r - color.b) * smoothstep(0.28, 0.78, color.g);
        float sheen = 1.0 - smoothstep(0.0, 0.115, abs(edge));
        color += vec3(0.23, 0.18, 0.10) * sheen * gilt * (0.35 + ridge);
        gl_FragColor = vec4(color, light * uAlpha);
      }
    `;
  }

  return {
    horizontal: buildShader(horizontal),
    vertical: buildShader(vertical),
  };
}
