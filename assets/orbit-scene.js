import * as THREE from 'three';

const stars = [
  { name: 'Rohini', x: .25, y: .14, points: [[-11,-7], [0,0], [13,-9], [8,-5], [-6,-4]], primary: true },
  { name: 'Pushya', x: .84, y: .40, points: [[0,0], [-9,7], [10,9]], primary: true },
  { name: 'Magha', x: .83, y: .74, points: [[0,0], [10,-8], [17,-9]], primary: true },
  { name: 'Krittika', x: .08, y: .34, points: [[0,0], [7,-5], [12,-2], [4,4], [15,4]] },
  { name: 'Ardra', x: .10, y: .76, points: [[0,0], [-8,7], [10,8]] },
  { name: 'Punarvasu', x: .57, y: .08, points: [[0,0], [13,6]] },
];

// An editorial arrangement, not a sky projection. Principal stars follow the Rashtriya Panchang.
// https://packolkata.imd.gov.in/panchang/en/nakshatra_division
function makeChart() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texture }));
  mesh.position.z = -12;
  let layoutKey = '';

  function draw(width, height, area, mobile) {
    const { x, y, w, h } = area;
    const key = [width, height, x, y, w, h, mobile].join('/');
    if (key === layoutKey) return;
    layoutKey = key;
    const ratio = Math.min(1.5, 1920/Math.max(width, height));
    canvas.width = Math.ceil(width*ratio);
    canvas.height = Math.ceil(height*ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, width, height);

    let seed = 114;
    const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0)/4294967296;
    for (let i = 0; i < (mobile ? 150 : 360); i++) {
      ctx.fillStyle = `rgba(170,197,225,${.09 + next()*.44})`;
      const size = .6 + next()*.75;
      ctx.fillRect(next()*width, next()*height, size, size);
    }

    ctx.lineJoin = 'round';
    ctx.textBaseline = 'middle';
    for (const star of stars) {
      if (!star.primary && mobile && h < 205 && star.name !== 'Krittika') continue;
      const sx = x + w*star.x, sy = y + h*star.y;
      const size = mobile ? .75 : 1;
      const points = star.points.map(([dx, dy]) => [sx + dx*size, sy + dy*size]);
      ctx.strokeStyle = star.primary ? '#a37a48' : '#5d523f';
      ctx.lineWidth = .75;
      for (const point of points.slice(1)) {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(...point);
        ctx.stroke();
      }
      for (let i = 0; i < points.length; i++) {
        ctx.fillStyle = i === 0 ? (star.primary ? '#f5c46b' : '#ae9873') : '#bfa888';
        ctx.beginPath();
        ctx.arc(...points[i], i === 0 ? (star.primary ? 2.3 : 1.5) : 1, 0, 2*Math.PI);
        ctx.fill();
      }
      ctx.font = `500 ${mobile ? 10 : 12}px ui-monospace, monospace`;
      ctx.fillStyle = star.primary ? '#f5c46b' : '#b7a17f';
      const label = star.name.toUpperCase();
      const labelWidth = ctx.measureText(label).width;
      const labelX = Math.min(width - labelWidth - 5, Math.max(5, sx - labelWidth/2));
      ctx.fillText(label, labelX, sy - (mobile ? 13 : 16));
    }
    texture.needsUpdate = true;
  }

  return { mesh, draw };
}

function makeSatellite() {
  const sat = new THREE.Group();
  const gold = new THREE.MeshPhongMaterial({ color: 0xc59346, specular: 0xe6c58b, shininess: 35 });
  const trim = new THREE.MeshPhongMaterial({ color: 0xeccd8d, shininess: 48 });
  const barrel = new THREE.MeshPhongMaterial({ color: 0x202834, specular: 0x7e94a7, shininess: 54 });
  const glass = new THREE.MeshPhongMaterial({ color: 0x162c42, emissive: 0x073331, specular: 0x90d7e6, shininess: 90 });
  function part(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    sat.add(mesh);
    return mesh;
  }
  part(new THREE.BoxGeometry(.83, .64, .77), gold, 0, 0, 0);
  const rim = new THREE.BoxGeometry(.87, .68, .065);
  part(rim, trim, 0, 0, -.39);
  part(rim, trim, 0, 0, .39);
  const rib = new THREE.BoxGeometry(.70, .025, .035);
  for (const z of [-.23, -.08, .08, .23]) part(rib, trim, 0, .331, z);
  part(new THREE.CylinderGeometry(.27, .3, .10, 20), trim, 0, 0, .45).rotation.x = Math.PI/2;
  part(new THREE.CylinderGeometry(.20, .23, .36, 20), barrel, 0, 0, .65).rotation.x = Math.PI/2;
  part(new THREE.TorusGeometry(.19, .023, 6, 20), trim, 0, 0, .83);
  part(new THREE.CircleGeometry(.178, 20), glass, 0, 0, .835);
  part(new THREE.CylinderGeometry(.017, .025, .36, 6), trim, -.30, .48, -.22).rotation.z = -.24;

  const cells = document.createElement('canvas');
  cells.width = 256;
  cells.height = 112;
  const ctx = cells.getContext('2d');
  ctx.fillStyle = '#ac8652';
  ctx.fillRect(0, 0, cells.width, cells.height);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 9; col++) {
      const gradient = ctx.createLinearGradient(0, row*27, 0, row*27 + 24);
      gradient.addColorStop(0, '#335591');
      gradient.addColorStop(1, '#14264b');
      ctx.fillStyle = gradient;
      ctx.fillRect(4 + col*27.7, 4 + row*26, 26.5, 24.8);
    }
  }
  const cellMap = new THREE.CanvasTexture(cells);
  cellMap.colorSpace = THREE.SRGBColorSpace;
  const wing = new THREE.MeshBasicMaterial({ map: cellMap, side: THREE.DoubleSide });
  const arm = new THREE.BoxGeometry(.24, .07, .08);
  const backing = new THREE.BoxGeometry(1.07, .52, .04);
  const panel = new THREE.PlaneGeometry(1.05, .50);
  const solarHinges = [];
  for (const side of [-1, 1]) {
    part(arm, trim, side*.52, .02, 0);
    const hinge = new THREE.Group();
    hinge.position.set(side*1.15, .02, 0);
    const face = new THREE.Mesh(panel, wing);
    const reverse = new THREE.Mesh(panel, wing);
    face.position.z = .021;
    reverse.position.z = -.021;
    hinge.add(new THREE.Mesh(backing, barrel), face, reverse);
    sat.add(hinge);
    solarHinges.push(hinge);
  }
  return { sat, solarHinges };
}

export function createOrbitScene(reducedMotion) {
  const sc = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-8, 8, 5, -5, .1, 80);
  const lighting = new THREE.Vector3(.72, .51, .65).normalize();
  const sun = new THREE.DirectionalLight(0xffecd1, 2.15);
  sun.position.copy(lighting).multiplyScalar(14);
  sc.add(sun, new THREE.HemisphereLight(0xccd9ff, 0x8c6948, 1.25));

  const chart = makeChart();
  sc.add(chart.mesh);
  const earthMaterial = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null }, uReady: { value: 0 }, uSun: { value: lighting } },
    vertexShader: `varying vec2 vUv; varying vec3 vNormal;
      void main() { vUv = uv; vNormal = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uReady; uniform vec3 uSun;
      varying vec2 vUv; varying vec3 vNormal;
      void main() {
        vec3 n = normalize(vNormal);
        float day = smoothstep(-.13, .76, dot(n, uSun));
        float rim = pow(1. - clamp(n.z, 0., 1.), 4.);
        vec3 surface = mix(vec3(.015, .05, .12), texture2D(uMap, vUv).rgb, uReady);
        vec3 shade = surface*(.11 + .99*day);
        vec3 air = vec3(.029, .19, .58)*rim*(.20 + day*.92);
        gl_FragColor = vec4(shade + air, 1.);
      }`,
  });
  // NASA Earth Observatory, Blue Marble Next Generation, July 2004 (Reto Stöckli).
  // https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/
  const earthTexture = new THREE.TextureLoader().load(new URL('./earth-blue-marble.webp', import.meta.url).href,
    () => { earthMaterial.uniforms.uReady.value = 1; });
  earthTexture.colorSpace = THREE.SRGBColorSpace;
  earthTexture.anisotropy = 2;
  earthMaterial.uniforms.uMap.value = earthTexture;

  const sphere = new THREE.SphereGeometry(3, 80, 48);
  sphere.rotateY(-Math.PI/2);
  const earth = new THREE.Mesh(sphere, earthMaterial);
  sc.add(earth);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(3.055, 56, 32), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vNormal;
      void main() { vNormal = normalMatrix*normal; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
    fragmentShader: `varying vec3 vNormal;
      void main() { float depth = max(normalize(vNormal).z, 0.); float k = pow(1. - depth, 6.);
        gl_FragColor = vec4(.037, .22, .72, k*.22); }`,
  }));
  sc.add(halo);

  const orbit = new THREE.Group();
  orbit.rotation.set(.26, -.24, .07);
  sc.add(orbit);
  const track = new THREE.EllipseCurve(0, 0, 4.27, 4.27).getPoints(144);
  orbit.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(track.slice(0, -1)),
    new THREE.LineBasicMaterial({ color: 0xd0a465, transparent: true, opacity: .27 })));

  const { sat, solarHinges } = makeSatellite();
  orbit.add(sat);
  const beamShape = new THREE.CylinderGeometry(.22, .018, 1, 20, 1, true).rotateX(Math.PI/2).translate(0, 0, .5);
  const beam = new THREE.Mesh(beamShape, new THREE.MeshBasicMaterial({
    color: 0x45d7da, opacity: .20, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }));
  beam.position.z = .84;
  sat.add(beam);

  const marker = new THREE.Mesh(new THREE.SphereGeometry(.046, 12, 8), new THREE.MeshBasicMaterial({ color: 0x7effef }));
  const radians = THREE.MathUtils.degToRad;
  const latitude = radians(19.5), longitude = radians(75.3);
  marker.position.set(Math.cos(latitude)*Math.sin(longitude), Math.sin(latitude), Math.cos(latitude)*Math.cos(longitude)).multiplyScalar(3.02);
  earth.add(marker);
  const focus = new THREE.Vector3(), satWorld = new THREE.Vector3();
  const viewInSatellite = new THREE.Vector3(), inverseOrientation = new THREE.Quaternion();

  function layout(width, height, area, mobile) {
    const pixelsPerUnit = Math.max(5, Math.min(area.w/9.6, area.h/8.75));
    const earthX = area.x + area.w*.41;
    const earthY = area.y + area.h*.58;
    cam.left = -width/(2*pixelsPerUnit);
    cam.right = -cam.left;
    cam.top = height/(2*pixelsPerUnit);
    cam.bottom = -cam.top;
    cam.position.set((width*.5 - earthX)/pixelsPerUnit, (earthY - height*.5)/pixelsPerUnit, 24);
    cam.updateProjectionMatrix();
    chart.mesh.position.x = cam.position.x;
    chart.mesh.position.y = cam.position.y;
    chart.mesh.scale.set(width/pixelsPerUnit, height/pixelsPerUnit, 1);
    chart.draw(width, height, area, mobile);
  }

  function update(progress, time) {
    const p = reducedMotion ? .48 : progress*progress*(3 - 2*progress);
    const t = reducedMotion ? 0 : time;
    earth.rotation.set(radians(20), radians(-88 + 25*p + Math.sin(t*.14)*6), 0);
    const angle = .76 + .27*p + Math.sin(t*.24)*.16;
    sat.position.set(4.27*Math.cos(angle), 4.27*Math.sin(angle), .16);
    marker.getWorldPosition(focus);
    sat.lookAt(focus);
    sat.rotateZ(-.18 + Math.sin(t*.31)*.12);
    sat.getWorldQuaternion(inverseOrientation).invert();
    viewInSatellite.set(0, 0, 1).applyQuaternion(inverseOrientation);
    const panelTilt = Math.atan2(-viewInSatellite.y, viewInSatellite.z) + .27;
    for (const hinge of solarHinges) hinge.rotation.x = panelTilt;
    const distance = sat.getWorldPosition(satWorld).distanceTo(focus);
    beam.scale.z = Math.max(.05, distance - beam.position.z);
    marker.scale.setScalar(1 + .17*Math.sin(t*2.3));
  }

  return { sc, cam, linear: true, layout, update };
}
