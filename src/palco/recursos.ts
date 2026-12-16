import {Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Texture, Vector4, WebGLRenderer} from 'three'

// A foto anterior dobra como uma página e revela a próxima. O desenho em repouso é HTML.
export function recursos(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({canvas, context, alpha:true})
  const camera = new OrthographicCamera(-1,1,1,-1,0.1,5)
  camera.position.z = 2
  const scene = new Scene()
  const mapa = new Texture()
  mapa.colorSpace = SRGBColorSpace
  const corte = new Vector4()
  const tempo = {value:0}
  const sentido = {value:1}
  const material = new ShaderMaterial({
    uniforms: {foto:{value:mapa}, corte:{value:corte}, tempo, sentido},
    transparent:true,
    vertexShader:`varying vec2 ponto;
      void main() {
        ponto = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader:`uniform sampler2D foto;
      uniform vec4 corte;
      uniform float tempo, sentido;
      varying vec2 ponto;
      void main() {
        float eixo = (ponto.x - .5)*sentido + .5;
        float d = 1.24 - tempo * 1.52 - eixo + (ponto.y-.5)*.18;
        float dobra = 1. - smoothstep(0.,.17,abs(d));
        vec2 uv = ponto + vec2(sentido * (.045*dobra + .025*tempo), .008*dobra);
        uv = (uv - corte.xy) / corte.zw;
        vec3 cor = texture2D(foto,clamp(uv,0.,1.)).rgb;
        cor *= 1. - .35*dobra;
        cor += vec3(.15,.11,.08)*pow(dobra,4.);
        gl_FragColor = vec4(cor, smoothstep(-.08,.10,d)*(1.-tempo*.46));
        #include <colorspace_fragment>
      }`,
  })
  const tela = new PlaneGeometry(2,2)
  scene.add(new Mesh(tela,material))
  let dpr = Math.min(1.5,devicePixelRatio)
  function preparar(img: HTMLImageElement, direcao: number) {
    const w = innerWidth, h = innerHeight
    const r = img.getBoundingClientRect()
    const escala = Math.max(r.width / img.naturalWidth,r.height / img.naturalHeight)
    const largura = img.naturalWidth * escala, altura = img.naturalHeight * escala
    corte.set((r.left+(r.width-largura)/2)/w,1-(r.top+(r.height+altura)/2)/h,largura/w,altura/h)
    sentido.value = direcao
    mapa.image = img
    mapa.needsUpdate = true
    renderer.setPixelRatio(dpr)
    renderer.setSize(w,h,false)
  }
  return {
    preparar,
    render(t:number) {
      tempo.value = t
      renderer.render(scene,camera)
    },
    reduzir() {dpr=1},
    info() {
      const {memory,render} = renderer.info
      return {geometrias:memory.geometries,texturas:memory.textures,chamadas:render.calls,triangulos:render.triangles,dpr}
    },
    liberar() {mapa.dispose();material.dispose();tela.dispose();renderer.dispose()},
  }
}
