import * as THREE from 'three';

export interface DustPuff {
  sprite: THREE.Sprite;
  angle: number;
  baseRadius: number;
  riseSpeed: number;
  baseScale: number;
  seed: number;
  heightOffset: number;
}

export interface DebrisChunk {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  x0: number;
  z0: number;
}

export interface SparkStreak {
  mesh: THREE.Mesh;
  dir: THREE.Vector3;
  speed: number;
}

export interface FightEnvironment {
  crackDecal: THREE.Mesh;
  craterSlabs: THREE.Mesh[];
  debris: DebrisChunk[];
  dustPuffs: DustPuff[];
  dustRing: THREE.Mesh;
  shockwaveRing: THREE.Mesh;
  shockwaveRing2: THREE.Mesh;
  sparks: SparkStreak[];
  impactLight: THREE.PointLight;
  parryLight: THREE.PointLight;
}

function makeAsphaltTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#252a34';
  ctx.fillRect(0, 0, 512, 512);

  let s = 1337;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 6500; i++) {
    const v = 26 + Math.floor(rand() * 32);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 2, 2 + rand() * 2);
  }
  ctx.strokeStyle = 'rgba(12,15,22,0.55)';
  ctx.lineWidth = 3;
  for (let k = 0; k <= 512; k += 128) {
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(k, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, k);
    ctx.lineTo(512, k);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function makeConcreteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3f4754';
  ctx.fillRect(0, 0, 512, 512);

  let s = 4242;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 4200; i++) {
    const v = 50 + Math.floor(rand() * 26);
    ctx.fillStyle = `rgba(${v},${v + 4},${v + 10},0.35)`;
    ctx.fillRect(rand() * 512, rand() * 512, 3 + rand() * 6, 3 + rand() * 6);
  }
  ctx.strokeStyle = 'rgba(18,22,30,0.55)';
  ctx.lineWidth = 3;
  for (let y = 0; y <= 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  return tex;
}

function makeCrackTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 190);
  grad.addColorStop(0, 'rgba(6,8,12,0.95)');
  grad.addColorStop(0.45, 'rgba(16,18,24,0.72)');
  grad.addColorStop(1, 'rgba(16,18,24,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  let s = 9001;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let r = 0; r < 14; r++) {
    let angle = (r / 14) * Math.PI * 2 + (rand() - 0.5) * 0.28;
    let x = 256;
    let y = 256;
    ctx.strokeStyle = '#07090d';
    ctx.lineWidth = 4 + rand() * 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 6 + Math.floor(rand() * 4);
    for (let st = 0; st < steps; st++) {
      angle += (rand() - 0.5) * 0.48;
      const len = 24 + rand() * 24;
      x += Math.cos(angle) * len;
      y += Math.sin(angle) * len;
      ctx.lineTo(x, y);
      if (st === 2 || st === 4) {
        ctx.save();
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        const a2 = angle + (rand() > 0.5 ? 0.55 : -0.55);
        ctx.lineTo(x + Math.cos(a2) * 38, y + Math.sin(a2) * 38);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(185,178,165,0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  return new THREE.CanvasTexture(c);
}

function makeDustTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  grad.addColorStop(0, 'rgba(222, 208, 188, 0.94)');
  grad.addColorStop(0.42, 'rgba(182, 168, 148, 0.62)');
  grad.addColorStop(0.76, 'rgba(130, 122, 112, 0.20)');
  grad.addColorStop(1, 'rgba(110, 104, 96, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function makeSkyDome(): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  // Sphere equator (horizon) sits precisely at y = 0.50!
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#090e1d');
  grad.addColorStop(0.28, '#172540');
  grad.addColorStop(0.39, '#4c2f4f');
  grad.addColorStop(0.46, '#c25138');
  grad.addColorStop(0.505, '#f59e0b');
  grad.addColorStop(0.54, '#3b2633');
  grad.addColorStop(1.0, '#111520');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  return new THREE.Mesh(
    new THREE.SphereGeometry(85, 24, 24),
    new THREE.MeshBasicMaterial({map: tex, side: THREE.BackSide, fog: false})
  );
}

export function buildFightEnvironment(scene: THREE.Scene): FightEnvironment {
  // Subtle dramatic dusk fog so orange sunset horizon pops vividly!
  scene.fog = new THREE.FogExp2(0x281f2e, 0.011);
  scene.add(makeSkyDome());

  // Dramatic warm-sunset key + cool indigo rim lighting
  const hemi = new THREE.HemisphereLight(0xa5b4fc, 0x3b271e, 0.65);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffcb8c, 2.5);
  keyLight.position.set(11, 13, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -10;
  keyLight.shadow.camera.right = 10;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -6;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.5);
  rimLight.position.set(-10, 9, -8);
  scene.add(rimLight);

  const backRim = new THREE.DirectionalLight(0xf59e0b, 0.9);
  backRim.position.set(2, 4, -14);
  scene.add(backRim);

  const impactLight = new THREE.PointLight(0xffaa55, 0, 14, 1.5);
  impactLight.position.set(0, 1.2, 0.35);
  scene.add(impactLight);

  const parryLight = new THREE.PointLight(0xfef08a, 0, 12, 1.4);
  parryLight.position.set(0, 1.4, 3.25);
  scene.add(parryLight);

  // Ground courtyard
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.MeshStandardMaterial({
      map: makeAsphaltTexture(),
      roughness: 0.86,
      metalness: 0.08,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // 5-Meter Concrete Building (front face at z = -2.5, rooftop surface at y = 5.0)
  const bldgMat = new THREE.MeshStandardMaterial({
    map: makeConcreteTexture(),
    roughness: 0.82,
    metalness: 0.08,
  });
  const building = new THREE.Mesh(new THREE.BoxGeometry(9.0, 5.0, 6.2), bldgMat);
  building.position.set(0, 2.5, -5.6);
  building.castShadow = true;
  building.receiveShadow = true;
  scene.add(building);

  const trimMat = new THREE.MeshStandardMaterial({color: 0x262d3a, roughness: 0.72});
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(9.26, 0.24, 6.46), trimMat);
  ledge.position.set(0, 4.94, -5.6);
  ledge.castShadow = true;
  ledge.receiveShadow = true;
  scene.add(ledge);

  // Side parapets (leaving wide open gap at center where Char 2 stands!)
  const paraL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 0.3), trimMat);
  paraL.position.set(-3.2, 5.3, -2.58);
  paraL.castShadow = true;
  scene.add(paraL);
  const paraR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 0.3), trimMat);
  paraR.position.set(3.2, 5.3, -2.58);
  paraR.castShadow = true;
  scene.add(paraR);

  const roofHouse = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 2.2), trimMat);
  roofHouse.position.set(-2.4, 6.0, -7.2);
  roofHouse.castShadow = true;
  scene.add(roofHouse);

  // Front windows on 5m building
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 0.7,
    roughness: 0.2,
    metalness: 0.45,
  });
  const winDarkMat = new THREE.MeshStandardMaterial({
    color: 0x162032,
    roughness: 0.25,
    metalness: 0.75,
  });
  for (let row = 0; row < 2; row++) {
    for (let col = -1; col <= 1; col++) {
      const lit = (row === 1 && col === -1) || (row === 0 && col === 1);
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.05, 0.08),
        lit ? winGlowMat : winDarkMat
      );
      win.position.set(col * 2.55, 1.7 + row * 1.85, -2.49);
      scene.add(win);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.1, 0.14), trimMat);
      frame.position.set(col * 2.55, 1.15 + row * 1.85, -2.48);
      scene.add(frame);
    }
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.25, 0.12), trimMat);
  door.position.set(0, 1.125, -2.48);
  scene.add(door);

  // 360° Distant City Skyline Silhouettes (so EVERY camera angle has urban depth!)
  const cityMat = new THREE.MeshBasicMaterial({color: 0x121623});
  const winDotMat = new THREE.MeshBasicMaterial({color: 0xfbbf24});
  let citySeed = 505;
  const crand = () => {
    citySeed = (citySeed * 16807) % 2147483647;
    return (citySeed - 1) / 2147483646;
  };
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + crand() * 0.1;
    const dist = 26 + crand() * 14;
    const w = 5.0 + crand() * 5.0;
    const h = 9.0 + crand() * 18.0;
    const d = 5.0 + crand() * 4.0;
    const tx = Math.cos(a) * dist;
    const tz = Math.sin(a) * dist;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cityMat);
    tower.position.set(tx, h / 2 - 0.5, tz);
    tower.lookAt(0, h / 2 - 0.5, 0);
    scene.add(tower);

    // Subtle distant glowing windows
    if (i % 2 === 0) {
      for (let k = 0; k < 3; k++) {
        const dot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.1), winDotMat);
        dot.position.set(
          tx * 0.9 + (crand() - 0.5) * 1.8,
          3.0 + crand() * (h - 5),
          tz * 0.9 + (crand() - 0.5) * 1.8
        );
        dot.lookAt(0, dot.position.y, 0);
        scene.add(dot);
      }
    }
  }

  // Streetlamps placed WIDE at courtyard corners so they NEVER block Kamera 3!
  const lampPositions: Array<[number, number, number]> = [
    [-7.8, 0, 1.5],
    [7.8, 0, -2.0],
    [-7.8, 0, 9.5],
    [7.8, 0, 9.5],
  ];
  for (const [lx, , lz] of lampPositions) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 5.2, 8), trimMat);
    pole.position.set(lx, 2.6, lz);
    pole.castShadow = true;
    scene.add(pole);
    const armDir = lx < 0 ? 1 : -1;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.08), trimMat);
    arm.position.set(lx + armDir * 0.5, 5.15, lz);
    scene.add(arm);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshBasicMaterial({color: 0xfff3c4})
    );
    bulb.position.set(lx + armDir * 0.98, 5.05, lz);
    scene.add(bulb);
  }

  // Crater crack decal at landing site (0, 0.02, 0.35)
  const crackDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 5.8),
    new THREE.MeshBasicMaterial({
      map: makeCrackTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0,
    })
  );
  crackDecal.rotation.x = -Math.PI / 2;
  crackDecal.position.set(0, 0.02, 0.35);
  scene.add(crackDecal);

  // Raised shattered concrete slabs around crater rim
  const craterSlabs: THREE.Mesh[] = [];
  const slabMat = new THREE.MeshStandardMaterial({color: 0x454b56, roughness: 0.92});
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.15;
    const rad = 0.85 + (i % 3) * 0.22;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.42), slabMat);
    slab.position.set(Math.cos(a) * rad, -0.1, 0.35 + Math.sin(a) * rad);
    slab.rotation.y = -a;
    slab.rotation.z = -0.35 - (i % 2) * 0.18;
    slab.castShadow = true;
    slab.visible = false;
    scene.add(slab);
    craterSlabs.push(slab);
  }

  // Flying shattered concrete rock debris chunks (36 deterministic chunks)
  const debris: DebrisChunk[] = [];
  let seed = 2026;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 36; i++) {
    const size = 0.08 + rand() * 0.18;
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), slabMat);
    mesh.castShadow = true;
    mesh.visible = false;
    scene.add(mesh);
    const a = rand() * Math.PI * 2;
    const spd = 1.8 + rand() * 4.5;
    debris.push({
      mesh,
      vx: Math.cos(a) * spd,
      vy: 2.5 + rand() * 5.2,
      vz: Math.sin(a) * spd,
      rx: (rand() - 0.5) * 9,
      ry: (rand() - 0.5) * 9,
      rz: (rand() - 0.5) * 9,
      x0: Math.cos(a) * 0.35,
      z0: 0.35 + Math.sin(a) * 0.35,
    });
  }

  // Volumetric Dust Cloud Sprites (65 layered soft puffs)
  const dustTex = makeDustTexture();
  const dustPuffs: DustPuff[] = [];
  for (let i = 0; i < 65; i++) {
    const mat = new THREE.SpriteMaterial({
      map: dustTex,
      transparent: true,
      depthWrite: false,
      opacity: 0,
      color: i % 3 === 0 ? 0xd9cbb8 : i % 3 === 1 ? 0xb5a693 : 0x998e82,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(0, 0.2, 0.35);
    scene.add(sprite);
    dustPuffs.push({
      sprite,
      angle: (i / 65) * Math.PI * 2 + rand() * 0.4,
      baseRadius: 0.4 + rand() * 2.5,
      riseSpeed: 0.5 + rand() * 2.1,
      baseScale: 1.5 + rand() * 2.3,
      seed: rand() * 100,
      heightOffset: rand() * 1.4,
    });
  }

  // Low expanding ground dust ring
  const dustRing = new THREE.Mesh(
    new THREE.RingGeometry(0.6, 1.4, 36),
    new THREE.MeshBasicMaterial({
      color: 0xd6c7b2,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  dustRing.rotation.x = -Math.PI / 2;
  dustRing.position.set(0, 0.08, 0.35);
  scene.add(dustRing);

  // Parry Shockwave Rings
  const shockwaveRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.048, 12, 48),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  scene.add(shockwaveRing);

  const shockwaveRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.032, 10, 40),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  scene.add(shockwaveRing2);

  // Golden-white parry spark streaks
  const sparks: SparkStreak[] = [];
  for (let i = 0; i < 24; i++) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.025, 0.38),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffffff : 0xfde047,
        transparent: true,
        opacity: 0,
      })
    );
    mesh.visible = false;
    scene.add(mesh);
    const phi = Math.acos(1 - 2 * rand());
    const theta = rand() * Math.PI * 2;
    const dir = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.cos(phi) * 0.65,
      Math.sin(phi) * Math.sin(theta)
    ).normalize();
    sparks.push({mesh, dir, speed: 5.5 + rand() * 5.0});
  }

  return {
    crackDecal,
    craterSlabs,
    debris,
    dustPuffs,
    dustRing,
    shockwaveRing,
    shockwaveRing2,
    sparks,
    impactLight,
    parryLight,
  };
}
