import * as THREE from 'three';

export interface FighterRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  tie: THREE.Group;
  mouth: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  rightFistMarker: THREE.Object3D;
  leftForearmMarker: THREE.Object3D;
}

export interface FighterOptions {
  preset: 'suit_blonde' | 'yellow_black';
}

function makeMat(color: number, roughness = 0.62, metalness = 0.08): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
  });
}

function buildSpikyHair(hairColor: number, style: 'blonde' | 'black'): THREE.Group {
  const g = new THREE.Group();
  const mat = makeMat(hairColor, 0.42, 0.14);

  // Upper hair crown lifted WELL above eyebrows so eyes/face are 100% clear!
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.144, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.46),
    mat
  );
  cap.position.set(0, 0.042, -0.015);
  cap.scale.set(1.02, 0.98, 1.06);
  cap.castShadow = true;
  g.add(cap);

  // Rear hair cleanly covering the back (-Z) of the head
  const back = new THREE.Mesh(
    new THREE.SphereGeometry(0.138, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    mat
  );
  back.position.set(0, 0.012, -0.024);
  back.rotation.x = -Math.PI * 0.56;
  back.scale.set(0.98, 1.02, 1.04);
  back.castShadow = true;
  g.add(back);

  // Subtle sideburn tufts tucked down framing temples
  for (const side of [-1, 1]) {
    const temple = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.10, 7), mat);
    temple.position.set(side * 0.112, 0.018, 0.032);
    temple.rotation.set(0.12, 0, Math.PI + side * 0.08);
    temple.castShadow = true;
    g.add(temple);
  }

  // Stylized anime-cinematic spikes angled upward/back/high-forehead
  const spikeSpecs: Array<[number, number, number, number, number, number, number, number]> =
    style === 'blonde'
      ? [
          [0.0, 0.18, -0.01, -0.25, 0, 0.0, 0.068, 0.19],
          [-0.08, 0.16, 0.0, -0.2, 0, 0.42, 0.058, 0.17],
          [0.08, 0.16, 0.0, -0.2, 0, -0.42, 0.058, 0.17],
          [-0.045, 0.145, 0.105, 0.85, 0.15, 0.25, 0.042, 0.14], // high bangs above brows
          [0.048, 0.15, 0.108, 0.88, -0.15, -0.22, 0.042, 0.14],
          [0.0, 0.14, -0.11, -1.05, 0, 0.0, 0.06, 0.16],
          [-0.08, 0.10, -0.12, -1.15, 0.22, 0.25, 0.052, 0.14],
          [0.08, 0.10, -0.12, -1.15, -0.22, -0.25, 0.052, 0.14],
        ]
      : [
          [0.0, 0.175, 0.0, -0.18, 0, 0.0, 0.064, 0.18],
          [-0.078, 0.155, -0.02, -0.35, 0, 0.36, 0.056, 0.16],
          [0.078, 0.155, -0.02, -0.35, 0, -0.36, 0.056, 0.16],
          [-0.055, 0.14, 0.105, 0.92, 0.18, 0.22, 0.038, 0.12],
          [0.0, 0.145, 0.112, 0.95, 0, 0.0, 0.04, 0.12],
          [0.055, 0.14, 0.105, 0.92, -0.18, -0.22, 0.038, 0.12],
          [0.0, 0.12, -0.12, -1.2, 0, 0, 0.056, 0.15],
          [-0.085, 0.07, -0.12, -1.3, 0.28, 0.22, 0.046, 0.13],
          [0.085, 0.07, -0.12, -1.3, -0.28, -0.22, 0.046, 0.13],
        ];

  for (const [x, y, z, rx, ry, rz, r, h] of spikeSpecs) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), mat);
    spike.position.set(x, y, z);
    spike.rotation.set(rx, ry, rz);
    spike.castShadow = true;
    g.add(spike);
  }
  return g;
}

export function createFighterRig({preset}: FighterOptions): FighterRig {
  const isSuit = preset === 'suit_blonde';

  const skinMat = makeMat(isSuit ? 0xefc9ab : 0xe9be9b, 0.52, 0.04);
  const jacketMat = makeMat(0x181c26, 0.55, 0.14);
  const shirtMat = makeMat(isSuit ? 0xf8fafc : 0xfacc15, 0.5, 0.05);
  const tieMat = makeMat(0x0c0e14, 0.36, 0.2);
  const pantsMat = makeMat(isSuit ? 0x121620 : 0x1e2433, 0.7, 0.08);
  const shoeMat = makeMat(0x0c0e14, 0.32, 0.28);
  const eyeWhiteMat = makeMat(0xf8fafc, 0.2, 0.0);
  const irisMat = makeMat(isSuit ? 0x2563eb : 0x0f172a, 0.18, 0.12);
  const pupilMat = makeMat(0x090b10, 0.2, 0.0);
  const mouthMat = makeMat(0x521c20, 0.72, 0.0);
  const browMat = makeMat(isSuit ? 0x926e22 : 0x0f1117, 0.5, 0.05);

  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 0.94;
  root.add(hips);

  // Pelvis / waist core (overlaps cleanly with torso so zero gap when leaning!)
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.155, 0.22, 16),
    pantsMat
  );
  pelvis.scale.set(1.08, 1.0, 0.72);
  pelvis.position.y = 0.01;
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  hips.add(pelvis);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.168, 0.168, 0.042, 16),
    shoeMat
  );
  belt.scale.set(1.09, 1.0, 0.74);
  belt.position.y = 0.065;
  hips.add(belt);
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.058, 0.036, 0.024),
    makeMat(0xeab308, 0.26, 0.85)
  );
  buckle.position.set(0, 0.065, 0.125);
  hips.add(buckle);

  // Torso pivot
  const torso = new THREE.Group();
  torso.position.y = 0.05;
  hips.add(torso);

  const chestMat = isSuit ? jacketMat : shirtMat;

  // Athletic tapered upper torso (extends cleanly BELOW belt line -> zero waist gap!)
  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.225, 0.165, 0.58, 16),
    chestMat
  );
  chest.scale.set(1.08, 1.0, 0.62);
  chest.position.y = 0.24;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // Softly rounded shoulder bridge
  const shoulderBridge = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.095, 0.34, 6, 12),
    chestMat
  );
  shoulderBridge.rotation.z = Math.PI / 2;
  shoulderBridge.position.set(0, 0.455, 0);
  shoulderBridge.scale.set(1, 1, 1.15);
  shoulderBridge.castShadow = true;
  torso.add(shoulderBridge);

  if (isSuit) {
    // Crisp white dress shirt V-front inside black jacket
    const shirtFront = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.032, 0.38, 8),
      shirtMat
    );
    shirtFront.scale.set(1.0, 1.0, 0.25);
    shirtFront.position.set(0, 0.33, 0.128);
    torso.add(shirtFront);

    // Jacket lapels
    const lapelGeo = new THREE.BoxGeometry(0.072, 0.34, 0.032);
    const lapelL = new THREE.Mesh(lapelGeo, makeMat(0x262c3b, 0.48, 0.16));
    lapelL.position.set(-0.078, 0.33, 0.132);
    lapelL.rotation.set(0.08, 0.12, -0.22);
    torso.add(lapelL);
    const lapelR = new THREE.Mesh(lapelGeo, makeMat(0x262c3b, 0.48, 0.16));
    lapelR.position.set(0.078, 0.33, 0.132);
    lapelR.rotation.set(0.08, -0.12, 0.22);
    torso.add(lapelR);

    // Suit lower skirt
    const tail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.195, 0.26, 14),
      jacketMat
    );
    tail.scale.set(1.12, 1.0, 0.68);
    tail.position.set(0, -0.05, -0.006);
    tail.castShadow = true;
    torso.add(tail);

    // Buttons
    for (const by of [0.15, 0.075]) {
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.016, 10),
        tieMat
      );
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, by, 0.126);
      torso.add(btn);
    }
  } else {
    // Yellow dress shirt collar wings & button placket
    const placket = new THREE.Mesh(
      new THREE.BoxGeometry(0.052, 0.48, 0.02),
      makeMat(0xeab308, 0.55, 0.05)
    );
    placket.position.set(0, 0.27, 0.128);
    torso.add(placket);
    const collarL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.03), shirtMat);
    collarL.position.set(-0.068, 0.525, 0.095);
    collarL.rotation.z = -0.38;
    torso.add(collarL);
    const collarR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.03), shirtMat);
    collarR.position.set(0.068, 0.525, 0.095);
    collarR.rotation.z = 0.38;
    torso.add(collarR);
  }

  // Tie pivot (animates with wind & jumps!)
  const tie = new THREE.Group();
  tie.position.set(0, 0.495, 0.145);
  torso.add(tie);
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.052, 0.03), tieMat);
  tie.add(knot);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.33, 0.018), tieMat);
  blade.position.set(0, -0.18, 0.004);
  tie.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.06, 4), tieMat);
  tip.rotation.set(Math.PI, Math.PI / 4, 0);
  tip.position.set(0, -0.37, 0.004);
  tie.add(tip);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.074, 0.15, 14), skinMat);
  neck.position.set(0, 0.56, 0.0);
  neck.castShadow = true;
  torso.add(neck);

  // Smooth sculpted head (no boxy grey jaw!)
  const head = new THREE.Group();
  head.position.set(0, 0.70, 0.015);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 22), skinMat);
  skull.scale.set(0.92, 1.15, 0.98);
  skull.castShadow = true;
  head.add(skull);

  // Smooth tapered chin subtly blending under skull
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), skinMat);
  chin.position.set(0, -0.075, 0.025);
  chin.scale.set(0.92, 0.9, 0.95);
  head.add(chin);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.03, 10, 10);
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(0.125, -0.005, -0.01);
  earL.scale.set(0.5, 1.0, 0.65);
  head.add(earL);
  const earR = new THREE.Mesh(earGeo, skinMat);
  earR.position.set(-0.125, -0.005, -0.01);
  earR.scale.set(0.5, 1.0, 0.65);
  head.add(earR);

  // Nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.052, 7), skinMat);
  nose.rotation.x = Math.PI * 0.44;
  nose.position.set(0, -0.015, 0.134);
  head.add(nose);

  // Expressive anime-cinematic eyes (cleanly positioned below raised hair!)
  for (const side of [-1, 1]) {
    const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.026, 0.016), eyeWhiteMat);
    sclera.position.set(side * 0.044, 0.016, 0.118);
    head.add(sclera);
    const iris = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.023, 0.019), irisMat);
    iris.position.set(side * 0.044, 0.015, 0.122);
    head.add(iris);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.021), pupilMat);
    pupil.position.set(side * 0.044, 0.015, 0.124);
    head.add(pupil);
  }

  // Sharp expressive eyebrows (\ / defiant glare)
  const browGeo = new THREE.BoxGeometry(0.066, 0.015, 0.022);
  const leftBrow = new THREE.Mesh(browGeo, browMat);
  leftBrow.position.set(0.044, 0.048, 0.124);
  leftBrow.rotation.z = 0.22;
  head.add(leftBrow);
  const rightBrow = new THREE.Mesh(browGeo, browMat);
  rightBrow.position.set(-0.044, 0.048, 0.124);
  rightBrow.rotation.z = -0.22;
  head.add(rightBrow);

  // Mouth (scales vertically during dialogue!)
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.014, 0.02), mouthMat);
  mouth.position.set(0, -0.068, 0.114);
  head.add(mouth);

  // Hair (lifted above eyes!)
  const hair = buildSpikyHair(isSuit ? 0xe8b93a : 0x11131a, isSuit ? 'blonde' : 'black');
  head.add(hair);

  // Arms builder with smooth sphere shoulder & elbow joints
  function makeArm(side: -1 | 1) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.255, 0.455, 0);
    torso.add(shoulder);

    const sBall = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), chestMat);
    sBall.castShadow = true;
    shoulder.add(sBall);

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.054, 0.30, 12),
      chestMat
    );
    upperArm.position.y = -0.15;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.30;
    shoulder.add(elbow);

    const eBall = new THREE.Mesh(new THREE.SphereGeometry(0.053, 12, 12), chestMat);
    elbow.add(eBall);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.043, 0.29, 12),
      chestMat
    );
    forearm.position.y = -0.145;
    forearm.castShadow = true;
    elbow.add(forearm);

    if (isSuit) {
      const cuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.032, 10),
        shirtMat
      );
      cuff.position.y = -0.28;
      elbow.add(cuff);
    }

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 12, 10),
      skinMat
    );
    hand.scale.set(0.85, 1.05, 0.92);
    hand.position.set(0, -0.32, 0.006);
    hand.castShadow = true;
    elbow.add(hand);

    const marker = new THREE.Object3D();
    marker.position.set(0, -0.33, 0.01);
    elbow.add(marker);

    return {shoulder, elbow, marker};
  }

  // +X = character's LEFT, -X = character's RIGHT when facing +Z
  const leftArm = makeArm(1);
  const rightArm = makeArm(-1);

  // Legs builder with smooth sphere hip & knee joints
  function makeLeg(side: -1 | 1) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.11, -0.05, 0);
    hips.add(hip);

    const hBall = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12), pantsMat);
    hip.add(hBall);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.080, 0.068, 0.44, 12),
      pantsMat
    );
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);

    const kBall = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 12), pantsMat);
    knee.add(kBall);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.052, 0.42, 12),
      pantsMat
    );
    shin.position.y = -0.21;
    shin.castShadow = true;
    knee.add(shin);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.104, 0.072, 0.225),
      shoeMat
    );
    shoe.position.set(0, -0.425, 0.052);
    shoe.castShadow = true;
    shoe.receiveShadow = true;
    knee.add(shoe);

    return {hip, knee};
  }

  const leftLeg = makeLeg(1);
  const rightLeg = makeLeg(-1);

  return {
    root,
    hips,
    torso,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    tie,
    mouth,
    leftBrow,
    rightBrow,
    rightFistMarker: rightArm.marker,
    leftForearmMarker: leftArm.marker,
  };
}
