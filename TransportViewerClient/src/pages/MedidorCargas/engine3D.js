// src/pages/MedidorCargas/engine3D.js
import { GAP, getGC } from '../../components/CargoForm/constants';

export const buildVehicle = (vehicleConfig, sceneState, THREE) => {
  // --- Funções Auxiliares de Construção ---
  const createMaterialPhong = (colorHex, shininessVal = 60, specularHex = 0x222222) =>
    new THREE.MeshPhongMaterial({
      color: colorHex,
      shininess: shininessVal,
      specular: new THREE.Color(specularHex)
    });

  const createMaterialTransparent = (colorHex, opacityVal = 0.12, shininessVal = 140) =>
    new THREE.MeshPhongMaterial({
      color: colorHex,
      transparent: true,
      opacity: opacityVal,
      side: THREE.DoubleSide,
      depthWrite: false,
      shininess: shininessVal,
      specular: new THREE.Color(0.7, 0.85, 1)
    });

  const createMesh = (geometry, material, posX, posY, posZ, rotX = 0, rotY = 0, rotZ = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(posX, posY, posZ);
    if (rotX || rotY || rotZ) mesh.rotation.set(rotX, rotY, rotZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isVehicle = true;
    sceneState.vehGrp.add(mesh);
    return mesh;
  };

  const createBox = (width, height, depth) => new THREE.BoxGeometry(width, height, depth);
  const createCylinder = (radius, height, segments = 20) => new THREE.CylinderGeometry(radius, radius, height, segments);

  // --- Dimensões Base do Veículo ---
  const length = vehicleConfig.L;
  const width = vehicleConfig.W;
  const height = vehicleConfig.H;
  const vehicleType = vehicleConfig.type;

  const groundClearance = getGC(vehicleType);
  const cargoBayYCenter = groundClearance + height / 2;

  // --- Materiais ---
  const matGlass = createMaterialTransparent(0x88bbdd, 0.10);
  const matFrame = createMaterialPhong(0x2a4060, 50, 0x445577);
  const matFloor = createMaterialPhong(0x8b6e3a, 15);
  const matCabin = createMaterialPhong(0x1c3355, 120, 0x4477cc);
  const matCabinDark = createMaterialPhong(0x162440, 80, 0x334488);
  const matWindow = new THREE.MeshPhongMaterial({ color: 0x99ccff, transparent: true, opacity: 0.38, shininess: 200, specular: new THREE.Color(1, 1, 1) });
  const matMetal = createMaterialPhong(0x445566, 140, 0x778899);
  const matChrome = createMaterialPhong(0xaabbcc, 200, 0xffffff);
  const matWheel = createMaterialPhong(0x111111, 20);
  const matRim = createMaterialPhong(0x999999, 180, 0xffffff);
  const matBumper = createMaterialPhong(0x1a1a1a, 40);
  const matGrill = createMaterialPhong(0x0d0d0d, 30);
  const matLight = new THREE.MeshPhongMaterial({ color: 0xffffaa, emissive: new THREE.Color(0.5, 0.5, 0) });
  const matBrake = new THREE.MeshPhongMaterial({ color: 0xff3300, emissive: new THREE.Color(0.35, 0.05, 0) });
  const matExhaust = createMaterialPhong(0x667788, 80, 0x889999);
  const matChassis = createMaterialPhong(0x0c1015, 20);
  const matRubber = createMaterialPhong(0x1a1a1a, 5);
  const matPlanks = createMaterialPhong(0x7a5218, 8);

  // Materiais extras para Munck e Carretas Prancha
  const matCrane = createMaterialPhong(0xea580c, 110, 0x553311);
  const matCraneDark = createMaterialPhong(0xb45309, 90, 0x442200);
  const matCraneYellow = createMaterialPhong(0xf59e0b, 100, 0x554400);
  const matReflectRed = new THREE.MeshPhongMaterial({ color: 0xdc2626, emissive: new THREE.Color(0.18, 0.02, 0.02) });
  const matReflectWhite = new THREE.MeshPhongMaterial({ color: 0xf8fafc, emissive: new THREE.Color(0.15, 0.15, 0.15) });
  const matBeacon = new THREE.MeshPhongMaterial({ color: 0xf59e0b, emissive: new THREE.Color(0.55, 0.28, 0) });

  // --- Rodas reutilizáveis ---
  const wheelRadiusMap = {
    small: 0.27, van: 0.31, truck: 0.43, semi: 0.52, sider: 0.52, ddeck: 0.52,
    munck: 0.46, munck30: 0.46, prancha: 0.49, lowboy: 0.46
  };
  const wheelRadius = wheelRadiusMap[vehicleType] || 0.43;
  const wheelThickness = wheelRadius * 0.55;
  const wheelY = wheelRadius;

  const addWheelCustom = (posX, posY, posZ, r = wheelRadius) => {
    const wThick = r * 0.55;
    const tireCore = new THREE.Mesh(createCylinder(r, wThick, 24), matWheel);
    tireCore.rotation.x = Math.PI / 2; tireCore.position.set(posX, posY, posZ); tireCore.castShadow = true; sceneState.vehGrp.add(tireCore);

    const sidewall = new THREE.Mesh(createCylinder(r * 0.96, wThick + 0.005, 24), matRubber);
    sidewall.rotation.x = Math.PI / 2; sidewall.position.set(posX, posY, posZ); sceneState.vehGrp.add(sidewall);

    const rimDisk = new THREE.Mesh(createCylinder(r * 0.62, wThick * 0.45, 10), matRim);
    rimDisk.rotation.x = Math.PI / 2; rimDisk.position.set(posX, posY, posZ); sceneState.vehGrp.add(rimDisk);

    for (let i = 0; i < 5; i++) {
      const angle = i * (Math.PI * 2 / 5);
      const spoke = new THREE.Mesh(createBox(r * 0.44, r * 0.09, wThick * 0.38), matChrome);
      spoke.rotation.z = angle;
      spoke.position.set(posX + Math.cos(angle) * r * 0.34, posY + Math.sin(angle) * r * 0.34, posZ);
      sceneState.vehGrp.add(spoke);
    }
    const hub = new THREE.Mesh(new THREE.SphereGeometry(r * 0.17, 8, 6), matChrome);
    hub.position.set(posX, posY, posZ); sceneState.vehGrp.add(hub);
  };

  const addDoubleWheelCustom = (posX, posY, posZ, r = wheelRadius) => {
    const wThick = r * 0.55;
    addWheelCustom(posX, posY, posZ + wThick * 0.64, r);
    addWheelCustom(posX, posY, posZ - wThick * 0.64, r);
  };

  const addWheel = (posX, posY, posZ) => addWheelCustom(posX, posY, posZ, wheelRadius);
  const addDoubleWheel = (posX, posY, posZ) => addDoubleWheelCustom(posX, posY, posZ, wheelRadius);

  // Faixas refletivas laterais (padrão DENATRAN)
  const addReflectiveStripes = (startX, endX, yPos, halfZ) => {
    let idx = 0;
    for (let sx = startX + 0.35; sx < endX - 0.35; sx += 0.45) {
      const mat = idx % 2 === 0 ? matReflectRed : matReflectWhite;
      createMesh(createBox(0.24, 0.042, 0.012), mat, sx, yPos, halfZ);
      createMesh(createBox(0.24, 0.042, 0.012), mat, sx, yPos, -halfZ);
      idx++;
    }
  };

  // Guia tracejada de altura regulamentar (para veículos abertos, sem fechar em baú de vidro)
  const addHeightLimitGuide = () => {
    const guideGeo = createBox(length, height, width);
    const guideEdges = new THREE.EdgesGeometry(guideGeo);
    const guideMat = new THREE.LineDashedMaterial({
      color: 0xd97706,
      dashSize: 0.35,
      gapSize: 0.25,
      transparent: true,
      opacity: 0.55
    });
    const guideLines = new THREE.LineSegments(guideEdges, guideMat);
    guideLines.position.set(0, cargoBayYCenter, 0);
    guideLines.computeLineDistances();
    guideLines.userData.isVehicle = true;
    sceneState.vehGrp.add(guideLines);
  };

  // Construtor reutilizável de cabine pesada (Caminhão / Cavalo Mecânico) com base independente da altura da prancha
  const buildHeavyCabin = (cabinX, baseY, cabLen, cabH, cabW, isSemiTractor = false) => {
    createMesh(createBox(cabLen, cabH, cabW), matCabin, cabinX, baseY + cabH / 2, 0);
    if (isSemiTractor) {
      createMesh(createBox(cabLen * 0.52, cabH * 0.24, cabW * 0.97), matCabinDark, cabinX - cabLen * 0.19, baseY + cabH * 0.88, 0);
    }
    createMesh(createBox(cabLen, 0.07, cabW * 0.93), matMetal, cabinX, baseY + cabH + 0.04, 0);
    createMesh(createBox(0.07, cabH * 0.44, cabW * 0.87), matWindow, cabinX + cabLen / 2, baseY + cabH * 0.71, 0);
    createMesh(createBox(cabLen * 0.44, cabH * 0.30, 0.06), matWindow, cabinX + cabLen * 0.04, baseY + cabH * 0.73, cabW / 2);
    createMesh(createBox(cabLen * 0.44, cabH * 0.30, 0.06), matWindow, cabinX + cabLen * 0.04, baseY + cabH * 0.73, -cabW / 2);
    createMesh(createBox(0.2, 0.58, cabW * 1.04), matBumper, cabinX + cabLen / 2 + 0.1, baseY + 0.29, 0);
    createMesh(createBox(0.065, 0.08, cabW * 0.9), matChrome, cabinX + cabLen / 2 + 0.115, baseY + 0.50, 0);
    createMesh(createBox(0.065, 0.08, cabW * 0.9), matChrome, cabinX + cabLen / 2 + 0.115, baseY + 0.26, 0);

    for (let g = 0; g < 6; g++) {
      createMesh(createBox(0.065, 0.045, cabW * 0.74), matGrill, cabinX + cabLen / 2 + 0.04, baseY + 0.14 + g * 0.065, 0);
    }

    [cabW * 0.37, -cabW * 0.37].forEach(z => createMesh(createBox(0.075, 0.20, 0.28), matLight, cabinX + cabLen / 2 + 0.05, baseY + 0.50, z));
    [cabW * 0.20, -cabW * 0.20].forEach(z => createMesh(createBox(0.055, 0.09, 0.15), matLight, cabinX + cabLen / 2 + 0.045, baseY + 0.15, z));

    [cabW / 2 + 0.14, -cabW / 2 - 0.14].forEach(z => {
      createMesh(createBox(0.06, 0.34, 0.055), matChrome, cabinX + cabLen * 0.22, baseY + cabH * 0.67, z > 0 ? cabW / 2 + 0.05 : -cabW / 2 - 0.05);
      createMesh(createBox(0.25, 0.17, 0.085), matCabinDark, cabinX + cabLen * 0.18, baseY + cabH * 0.79, z);
    });

    [cabW * 0.36, -cabW * 0.36].forEach(z =>
      createMesh(createCylinder(0.07, cabH * 0.48, 10), matExhaust, cabinX - cabLen * 0.32, baseY + cabH + cabH * 0.22, z)
    );

    createMesh(createBox(0.95, 0.42, 0.30), matMetal, cabinX - cabLen * 0.10, baseY + 0.20, cabW / 2 + 0.16);
    createMesh(createBox(0.95, 0.42, 0.30), matMetal, cabinX - cabLen * 0.10, baseY + 0.20, -cabW / 2 - 0.16);

    [0.22, 0.40].forEach(stepY => {
      createMesh(createBox(0.30, 0.04, 0.24), matChrome, cabinX + cabLen * 0.24, stepY, cabW / 2 + 0.13);
      createMesh(createBox(0.30, 0.04, 0.24), matChrome, cabinX + cabLen * 0.24, stepY, -cabW / 2 - 0.13);
    });

    // Giroflex âmbar de sinalização no teto da cabine
    [cabW * 0.26, -cabW * 0.26].forEach(z => {
      createMesh(createCylinder(0.08, 0.11, 14), matBeacon, cabinX + cabLen * 0.12, baseY + cabH + 0.12, z);
    });
  };

  // =========================================================================
  // 1. MODELOS ESPECIAIS ABERTOS: CAMINHÃO MUNCK & CARRETAS PRANCHA
  // =========================================================================
  const isOpenBed = ['munck', 'munck30', 'prancha', 'lowboy'].includes(vehicleType);

  if (isOpenBed) {
    addHeightLimitGuide();

    // ---------------- A) CAMINHÃO MUNCK (5t-20t e 30t+ Bitruck) ----------------
    if (vehicleType === 'munck' || vehicleType === 'munck30') {
      const isHeavy = vehicleType === 'munck30';
      const craneSpace = isHeavy ? 1.65 : 1.35;
      const craneX = length / 2 + craneSpace / 2;

      // Assoalho da carroceria aberta útil (~7m centrados em [-L/2, +L/2])
      createMesh(createBox(length, 0.07, width), matFloor, 0, groundClearance + 0.035, 0);
      for (let px = -length / 2 + 0.30; px < length / 2 - 0.10; px += 0.32) {
        createMesh(createBox(0.016, 0.076, width), matPlanks, px, groundClearance + 0.038, 0);
      }

      // Longarinas externas da plataforma + faixas refletivas
      createMesh(createBox(length + 0.04, 0.12, 0.06), matFrame, 0, groundClearance - 0.01, width / 2 + 0.03);
      createMesh(createBox(length + 0.04, 0.12, 0.06), matFrame, 0, groundClearance - 0.01, -width / 2 - 0.03);
      createMesh(createBox(0.06, 0.12, width + 0.12), matFrame, -length / 2 - 0.02, groundClearance - 0.01, 0);
      addReflectiveStripes(-length / 2, length / 2, groundClearance - 0.01, width / 2 + 0.066);

      // Guardas laterais baixas de carroceria aberta (posicionadas fora de ±width/2 para não colidir com cargas)
      [width / 2 + 0.045, -width / 2 - 0.045].forEach(z => {
        createMesh(createBox(length, 0.13, 0.03), matFloor, 0, groundClearance + 0.15, z);
        createMesh(createBox(length, 0.12, 0.03), matFloor, 0, groundClearance + 0.31, z);
        const numStakes = 6;
        for (let s = 0; s <= numStakes; s++) {
          const sx = -length / 2 + (length / numStakes) * s;
          createMesh(createBox(0.05, 0.40, 0.04), matFrame, sx, groundClearance + 0.20, z);
        }
      });
      // Tampa traseira baixa e malhal frontal de proteção
      createMesh(createBox(0.03, 0.31, width + 0.06), matFloor, -length / 2 - 0.035, groundClearance + 0.22, 0);
      createMesh(createBox(0.05, 0.78, width + 0.08), matFrame, length / 2 + 0.03, groundClearance + 0.44, 0);

      // Base e Sapatas Estabilizadoras (dianteiras estendidas/apoiadas + traseiras auxiliares)
      createMesh(createBox(craneSpace - 0.08, 0.24, width * 0.92), matChassis, craneX, groundClearance - 0.09, 0);
      createMesh(createBox(0.26, 0.22, width + 0.74), matCraneDark, craneX, groundClearance - 0.16, 0);

      [width / 2 + 0.33, -width / 2 - 0.33].forEach(z => {
        const legTop = groundClearance - 0.06;
        createMesh(createCylinder(0.085, legTop - 0.32, 16), matCraneYellow, craneX, (legTop + 0.32) / 2, z);
        createMesh(createCylinder(0.052, 0.32, 16), matChrome, craneX, 0.18, z);
        createMesh(createBox(0.32, 0.05, 0.32), matMetal, craneX, 0.025, z);
      });

      const rearOutX = -length / 2 + 0.55;
      [width / 2 + 0.13, -width / 2 - 0.13].forEach(z => {
        createMesh(createCylinder(0.068, 0.56, 14), matCraneDark, rearOutX, groundClearance - 0.32, z);
        createMesh(createBox(0.22, 0.04, 0.22), matMetal, rearOutX, groundClearance - 0.61, z);
      });

      // Torre Giratória e Guindauto Articulado (Munck) recolhido atrás da cabine
      const colW = isHeavy ? 0.38 : 0.30;
      const colH = isHeavy ? 1.48 : 1.28;
      const colZ = -0.20;
      const colBaseY = groundClearance + 0.22;

      createMesh(createCylinder(isHeavy ? 0.36 : 0.28, 0.22, 20), matCraneDark, craneX, groundClearance + 0.11, colZ);
      createMesh(createBox(colW, colH, colW), matCrane, craneX, colBaseY + colH / 2, colZ);

      // Pistão hidráulico principal de elevação
      createMesh(createCylinder(0.085, colH * 0.58, 14), matChassis, craneX, colBaseY + colH * 0.38, colZ + 0.24, 0.26, 0, 0);
      createMesh(createCylinder(0.055, colH * 0.46, 14), matChrome, craneX, colBaseY + colH * 0.72, colZ + 0.34, 0.26, 0, 0);

      // 1ª Lança, 2ª Lança Articulada e Estágios Telescópicos recolhidos transversalmente
      const boomLen = width * 0.72;
      const topBoomY = colBaseY + colH + 0.08;
      createMesh(createBox(colW * 0.88, colW * 0.90, boomLen), matCrane, craneX, topBoomY, 0.10, -0.08, 0, 0);
      createMesh(createBox(colW * 0.72, colW * 0.70, boomLen * 0.94), matCraneYellow, craneX - 0.02, topBoomY - 0.25, 0.14);
      createMesh(createBox(colW * 0.50, colW * 0.48, boomLen * 1.06), matChassis, craneX - 0.02, topBoomY - 0.25, 0.22);

      // Moitão e Gancho suspensos
      const hookZ = 0.22 + boomLen * 0.50;
      createMesh(createCylinder(0.014, 0.32, 8), matMetal, craneX - 0.02, topBoomY - 0.44, hookZ);
      createMesh(createBox(0.11, 0.15, 0.09), matCraneYellow, craneX - 0.02, topBoomY - 0.62, hookZ);
      createMesh(createBox(0.04, 0.11, 0.08), matChrome, craneX - 0.02, topBoomY - 0.74, hookZ);

      // Chassi contínuo (carroceria + berço do guindaste + cabine)
      const cabLen = 2.05;
      const cabBaseY = 0.58;
      const cabH = 2.18;
      const cabW = 2.50;
      const cabinX = length / 2 + craneSpace + cabLen / 2;

      const chassisStart = -length / 2;
      const chassisEnd = cabinX + cabLen * 0.38;
      const chassisLen = chassisEnd - chassisStart;
      const chassisCenter = (chassisStart + chassisEnd) / 2;

      createMesh(createBox(chassisLen, 0.22, 0.14), matChassis, chassisCenter, 0.52, 0.42);
      createMesh(createBox(chassisLen, 0.22, 0.14), matChassis, chassisCenter, 0.52, -0.42);
      for (let cx = chassisStart + 0.6; cx < chassisEnd; cx += 1.4) {
        createMesh(createBox(0.14, 0.16, 0.96), matChassis, cx, 0.50, 0);
      }

      buildHeavyCabin(cabinX, cabBaseY, cabLen, cabH, cabW, false);

      // Rodas: Truck (3 eixos) para 5t-20t | Bitruck (4 eixos, duplo direcional) para 30t+
      const frontWheelZ = cabW / 2 - 0.08;
      addWheel(cabinX + cabLen * 0.22, wheelY, frontWheelZ);
      addWheel(cabinX + cabLen * 0.22, wheelY, -frontWheelZ);

      if (isHeavy) {
        const secondSteerX = length / 2 + craneSpace * 0.45;
        addWheel(secondSteerX, wheelY, frontWheelZ);
        addWheel(secondSteerX, wheelY, -frontWheelZ);
      }

      const rearWheelZ = width / 2 - 0.18;
      addDoubleWheel(-length / 2 + 1.15, wheelY, rearWheelZ);
      addDoubleWheel(-length / 2 + 1.15, wheelY, -rearWheelZ);
      addDoubleWheel(-length / 2 + 2.35, wheelY, rearWheelZ);
      addDoubleWheel(-length / 2 + 2.35, wheelY, -rearWheelZ);

      // Para-choque traseiro e lanternas
      [width * 0.34, -width * 0.34].forEach(z => createMesh(createBox(0.055, 0.16, 0.24), matBrake, -length / 2 - 0.04, 0.68, z));
      createMesh(createBox(0.06, 0.12, width * 0.86), matChrome, -length / 2 - 0.04, 0.46, 0);
      return;
    }

    // ---------------- B) CARRETA PRANCHA PADRÃO (12m–14m, piso ~1,20m) ----------------
    if (vehicleType === 'prancha') {
      // Plataforma aberta reforçada (madeira + trilhos metálicos para máquinas)
      createMesh(createBox(length, 0.07, width), matFloor, 0, groundClearance + 0.035, 0);
      for (let px = -length / 2 + 0.35; px < length / 2 - 0.15; px += 0.35) {
        createMesh(createBox(0.018, 0.075, width), matPlanks, px, groundClearance + 0.038, 0);
      }
      [width * 0.27, -width * 0.27].forEach(z => {
        createMesh(createBox(length - 0.15, 0.078, 0.58), matMetal, 0, groundClearance + 0.039, z);
      });

      // Vigas laterais I-beam niveladas com o topo do piso (groundClearance + 0.07) + faixas refletivas
      createMesh(createBox(length, 0.22, 0.08), matFrame, 0, groundClearance - 0.04, width / 2 + 0.035);
      createMesh(createBox(length, 0.22, 0.08), matFrame, 0, groundClearance - 0.04, -width / 2 - 0.035);
      addReflectiveStripes(-length / 2, length / 2, groundClearance - 0.04, width / 2 + 0.08);

      // Argolas laterais de amarração de carga
      for (let lx = -length / 2 + 0.8; lx < length / 2 - 0.5; lx += 1.3) {
        createMesh(createBox(0.08, 0.09, 0.05), matCraneYellow, lx, groundClearance - 0.16, width / 2 + 0.04);
        createMesh(createBox(0.08, 0.09, 0.05), matCraneYellow, lx, groundClearance - 0.16, -width / 2 - 0.04);
      }

      // Chanfro traseiro e Rampas Articuladas de Embarque
      createMesh(createBox(0.50, 0.16, width), matFrame, -length / 2 - 0.20, groundClearance - 0.06, 0, 0, 0, 0.20);
      [width * 0.27, -width * 0.27].forEach(z => {
        createMesh(createBox(0.10, 1.72, 0.66), matFrame, -length / 2 - 0.36, groundClearance + 0.78, z, 0, 0, -0.14);
        for (let r = 0; r < 7; r++) {
          createMesh(createBox(0.13, 0.045, 0.64), matCraneYellow, -length / 2 - 0.32 + r * 0.03, groundClearance + 0.12 + r * 0.23, z, 0, 0, -0.14);
        }
      });

      // Chassi inferior da prancha + pés mecânicos + 3 eixos traseiros duplos
      const mainBeamLen = length - 2.6;
      createMesh(createBox(mainBeamLen, 0.32, 0.16), matChassis, -1.1, groundClearance - 0.26, 0.55);
      createMesh(createBox(mainBeamLen, 0.32, 0.16), matChassis, -1.1, groundClearance - 0.26, -0.55);
      createMesh(createBox(2.6, 0.14, 1.25), matChassis, length / 2 - 1.2, groundClearance - 0.07, 0);

      // Pés de apoio
      [0.75, -0.75].forEach(z => {
        createMesh(createBox(0.14, 0.76, 0.14), matMetal, length / 2 - 3.2, 0.66, z);
        createMesh(createBox(0.26, 0.05, 0.26), matMetal, length / 2 - 3.2, 0.28, z);
      });

      const trailerWheelZ = width / 2 - 0.22;
      for (let ax = 0; ax < 3; ax++) {
        addDoubleWheel(-length / 2 + 1.15 + ax * 1.20, wheelY, trailerWheelZ);
        addDoubleWheel(-length / 2 + 1.15 + ax * 1.20, wheelY, -trailerWheelZ);
      }

      // Cavalo Mecânico acoplado à frente da prancha
      const cabLen = 2.30, cabBaseY = 0.66, cabH = 2.35, cabW = 2.52;
      const cabinX = length / 2 + 1.50 + cabLen / 2;
      const tracChassisStart = length / 2 - 1.05;
      const tracChassisEnd = cabinX + cabLen * 0.38;

      createMesh(createBox(tracChassisEnd - tracChassisStart, 0.22, 0.92), matChassis, (tracChassisStart + tracChassisEnd) / 2, 0.52, 0);
      createMesh(createBox(0.85, 0.14, 0.92), matMetal, length / 2 - 0.15, 1.02, 0);

      buildHeavyCabin(cabinX, cabBaseY, cabLen, cabH, cabW, true);

      const tracFrontZ = cabW / 2 - 0.08;
      const tracRearZ = cabW / 2 - 0.16;
      addWheel(cabinX + cabLen * 0.22, wheelY, tracFrontZ);
      addWheel(cabinX + cabLen * 0.22, wheelY, -tracFrontZ);
      addDoubleWheel(length / 2 + 0.45, wheelY, tracRearZ);
      addDoubleWheel(length / 2 + 0.45, wheelY, -tracRearZ);
      addDoubleWheel(length / 2 - 0.70, wheelY, tracRearZ);
      addDoubleWheel(length / 2 - 0.70, wheelY, -tracRearZ);

      [width * 0.35, -width * 0.35].forEach(z => createMesh(createBox(0.055, 0.16, 0.24), matBrake, -length / 2 - 0.36, 0.72, z));
      return;
    }

    // ---------------- C) CARRETA PRANCHA REBAIXADA / LOW BOY (piso ~0,90m + pescoço) ----------------
    if (vehicleType === 'lowboy') {
      const rearDeckLen = 3.10;
      const neckLen = 3.40;

      // 1) Berço Central Rebaixado Útil (~7,5m em [-L/2, +L/2], piso a 0,90m)
      createMesh(createBox(length, 0.07, width), matFloor, 0, groundClearance + 0.035, 0);
      for (let px = -length / 2 + 0.32; px < length / 2 - 0.15; px += 0.34) {
        createMesh(createBox(0.018, 0.075, width), matPlanks, px, groundClearance + 0.038, 0);
      }
      [width * 0.28, -width * 0.28].forEach(z => {
        createMesh(createBox(length - 0.12, 0.078, 0.64), matMetal, 0, groundClearance + 0.039, z);
      });

      // Vigas laterais rebaixadas profundas + espinha central baixa (vão livre realista ~0,42m do solo)
      createMesh(createBox(length, 0.38, 0.10), matFrame, 0, groundClearance - 0.12, width / 2 + 0.045);
      createMesh(createBox(length, 0.38, 0.10), matFrame, 0, groundClearance - 0.12, -width / 2 - 0.045);
      createMesh(createBox(length + 0.3, 0.46, width * 0.46), matChassis, 0, groundClearance - 0.23, 0);
      addReflectiveStripes(-length / 2, length / 2, groundClearance - 0.08, width / 2 + 0.10);

      // Alargadores laterais amarelos de sinalização (largura 3,00m)
      for (let bx = -length / 2 + 0.6; bx < length / 2 - 0.4; bx += 1.25) {
        createMesh(createBox(0.10, 0.10, 0.08), matCraneYellow, bx, groundClearance - 0.24, width / 2 + 0.06);
        createMesh(createBox(0.10, 0.10, 0.08), matCraneYellow, bx, groundClearance - 0.24, -width / 2 - 0.06);
      }

      // 2) Deck Traseiro Elevado sobre os 3 Eixos + Rampas Articuladas
      createMesh(createBox(0.55, 0.18, width), matFrame, -length / 2 - 0.22, groundClearance + 0.14, 0, 0, 0, -0.42);
      const rearPlatLen = rearDeckLen - 0.35;
      const rearPlatX = -length / 2 - 0.35 - rearPlatLen / 2;
      createMesh(createBox(rearPlatLen, 0.18, width), matMetal, rearPlatX, 1.13, 0);
      createMesh(createBox(rearPlatLen, 0.20, 0.08), matFrame, rearPlatX, 1.12, width / 2 + 0.035);
      createMesh(createBox(rearPlatLen, 0.20, 0.08), matFrame, rearPlatX, 1.12, -width / 2 - 0.035);
      addReflectiveStripes(-length / 2 - rearDeckLen, -length / 2 - 0.4, 1.12, width / 2 + 0.08);

      const lbWheelZ = width / 2 - 0.24;
      for (let ax = 0; ax < 3; ax++) {
        addDoubleWheel(-length / 2 - 0.85 - ax * 1.00, wheelY, lbWheelZ);
        addDoubleWheel(-length / 2 - 0.85 - ax * 1.00, wheelY, -lbWheelZ);
      }

      const rampX = -length / 2 - rearDeckLen - 0.18;
      [width * 0.28, -width * 0.28].forEach(z => {
        createMesh(createBox(0.11, 1.78, 0.68), matFrame, rampX, 1.92, z, 0, 0, -0.15);
        for (let r = 0; r < 7; r++) {
          createMesh(createBox(0.14, 0.045, 0.66), matCraneYellow, rampX + 0.03 + r * 0.03, 1.24 + r * 0.23, z, 0, 0, -0.15);
        }
      });
      [width * 0.36, -width * 0.36].forEach(z => createMesh(createBox(0.055, 0.16, 0.24), matBrake, rampX - 0.04, 0.88, z));

      // 3) Pescoço de Ganso (Gooseneck) Frontal Elevado (+L/2 até +L/2 + 3,40m)
      createMesh(createBox(0.28, 0.64, width * 0.84), matFrame, length / 2 + 0.14, groundClearance + 0.25, 0);
      [width * 0.36, -width * 0.36].forEach(z => {
        createMesh(createBox(1.05, 0.30, 0.14), matFrame, length / 2 + 0.52, 1.18, z, 0, 0, 0.45);
      });

      const neckTopLen = neckLen - 0.65;
      const neckTopX = length / 2 + 0.65 + neckTopLen / 2;
      const neckW = 2.48;
      createMesh(createBox(neckTopLen, 0.20, neckW), matFrame, neckTopX, 1.38, 0);
      createMesh(createBox(neckTopLen - 0.1, 0.05, neckW - 0.12), matFloor, neckTopX, 1.50, 0);
      addReflectiveStripes(length / 2 + 0.7, length / 2 + neckLen, 1.38, neckW / 2 + 0.01);

      // Estepe horizontal apoiado sobre o pescoço
      createMesh(createCylinder(0.45, 0.26, 20), matWheel, neckTopX - 0.35, 1.65, 0);
      createMesh(createCylinder(0.25, 0.27, 12), matRim, neckTopX - 0.35, 1.65, 0);

      // 4) Cavalo Mecânico Pesado 6x4 acoplado sob o pescoço
      const tractorR = 0.49;
      const cabLen = 2.35, cabBaseY = 0.66, cabH = 2.38, cabW = 2.52;
      const fifthWheelX = length / 2 + neckLen - 0.55;
      const cabinX = fifthWheelX + 1.55 + cabLen / 2;
      const tracStart = fifthWheelX - 1.15;
      const tracEnd = cabinX + cabLen * 0.38;

      createMesh(createBox(tracEnd - tracStart, 0.22, 0.94), matChassis, (tracStart + tracEnd) / 2, 0.52, 0);
      createMesh(createBox(0.85, 0.15, 0.92), matMetal, fifthWheelX, 1.18, 0);

      buildHeavyCabin(cabinX, cabBaseY, cabLen, cabH, cabW, true);

      const tracFrontZ = cabW / 2 - 0.08;
      const tracRearZ = cabW / 2 - 0.16;
      addWheelCustom(cabinX + cabLen * 0.22, tractorR, tracFrontZ, tractorR);
      addWheelCustom(cabinX + cabLen * 0.22, tractorR, -tracFrontZ, tractorR);
      addDoubleWheelCustom(fifthWheelX + 0.55, tractorR, tracRearZ, tractorR);
      addDoubleWheelCustom(fifthWheelX + 0.55, tractorR, -tracRearZ, tractorR);
      addDoubleWheelCustom(fifthWheelX - 0.60, tractorR, tracRearZ, tractorR);
      addDoubleWheelCustom(fifthWheelX - 0.60, tractorR, -tracRearZ, tractorR);
      return;
    }
  }

  // =========================================================================
  // 2. VEÍCULOS ORIGINAIS (BAÚ FECHADO, SIDER E DOUBLE DECK)
  // =========================================================================
  createMesh(createBox(length, height, 0.04), matGlass, 0, cargoBayYCenter, width / 2);
  createMesh(createBox(length, height, 0.04), matGlass, 0, cargoBayYCenter, -width / 2);
  createMesh(createBox(0.04, height, width), matGlass, -length / 2, cargoBayYCenter, 0);
  createMesh(createBox(length, 0.04, width), matGlass, 0, groundClearance + height, 0);

  // --- Chão (Assoalho) ---
  createMesh(createBox(length, 0.07, width), matFloor, 0, groundClearance + 0.035, 0);
  for (let plankX = -length / 2 + 0.3; plankX < length / 2 - 0.1; plankX += 0.3) {
    const plankMesh = new THREE.Mesh(createBox(0.015, 0.075, width), matPlanks);
    plankMesh.position.set(plankX, groundClearance + 0.04, 0);
    sceneState.vehGrp.add(plankMesh);
  }

  // --- Estrutura (Frame) ---
  const frameThickness = 0.055;
  createMesh(createBox(length + 0.01, frameThickness, frameThickness), matFrame, 0, groundClearance + height, width / 2);
  createMesh(createBox(length + 0.01, frameThickness, frameThickness), matFrame, 0, groundClearance + height, -width / 2);
  createMesh(createBox(length + 0.01, frameThickness, frameThickness), matFrame, 0, groundClearance, width / 2);
  createMesh(createBox(length + 0.01, frameThickness, frameThickness), matFrame, 0, groundClearance, -width / 2);

  const numPillars = Math.max(2, Math.ceil(length / 2.5));
  for (let i = 0; i <= numPillars; i++) {
    const pillarX = -length / 2 + (length / numPillars) * i;
    createMesh(createBox(frameThickness, height + frameThickness, frameThickness), matFrame, pillarX, cargoBayYCenter, width / 2);
    createMesh(createBox(frameThickness, height + frameThickness, frameThickness), matFrame, pillarX, cargoBayYCenter, -width / 2);
  }

  const numBeams = Math.max(2, Math.ceil(length / 3));
  for (let i = 0; i <= numBeams; i++) {
    createMesh(createBox(frameThickness, frameThickness, width), matFrame, -length / 2 + (length / numBeams) * i, groundClearance + height, 0);
  }

  // --- Chassi ---
  createMesh(createBox(length + 0.2, 0.15, width * 0.52), matChassis, -0.05, groundClearance * 0.35, 0);
  [-length / 3, 0, length / 3].forEach(posX => {
    createMesh(createBox(0.12, 0.12, width * 0.52), matChassis, posX, groundClearance * 0.28, 0);
  });

  // --- Cabine ---
  const cabinLengthMap = { small: 1.55, van: 1.35, truck: 2.0, semi: 2.3, sider: 2.3, ddeck: 2.3 };
  const cabinHeightMap = { small: height + 0.02, van: height, truck: height * 0.97, semi: height * 0.88, sider: height * 0.88, ddeck: height * 0.6 };

  const cabinLength = cabinLengthMap[vehicleType] || 2.0;
  const cabinHeight = cabinHeightMap[vehicleType] || height * 0.97;
  const cabinWidth = width + 0.04;
  const cabinX = length / 2 + cabinLength / 2;

  if (vehicleType === 'small') {
    createMesh(createBox(cabinLength, cabinHeight, cabinWidth), matCabin, cabinX, groundClearance + cabinHeight / 2, 0);
    createMesh(createBox(cabinLength * 0.52, cabinHeight * 0.43, cabinWidth * 0.88), matWindow, cabinX + cabinLength * 0.02, groundClearance + cabinHeight * 0.72, 0);
    createMesh(createBox(0.04, cabinHeight * 0.35, cabinWidth * 0.8), matWindow, cabinX - cabinLength / 2, groundClearance + cabinHeight * 0.68, 0);
    createMesh(createBox(cabinLength * 0.34, cabinHeight * 0.26, 0.04), matWindow, cabinX - cabinLength * 0.06, groundClearance + cabinHeight * 0.73, cabinWidth / 2);
    createMesh(createBox(cabinLength * 0.34, cabinHeight * 0.26, 0.04), matWindow, cabinX - cabinLength * 0.06, groundClearance + cabinHeight * 0.73, -cabinWidth / 2);
    createMesh(createBox(0.11, 0.36, cabinWidth * 1.02), matBumper, cabinX + cabinLength / 2 + 0.055, groundClearance + 0.18, 0);
    createMesh(createBox(0.065, 0.2, cabinWidth * 0.72), matGrill, cabinX + cabinLength / 2 + 0.04, groundClearance + 0.18, 0);
    [cabinWidth * 0.33, -cabinWidth * 0.33].forEach(z => createMesh(createBox(0.055, 0.13, 0.18), matLight, cabinX + cabinLength / 2 + 0.035, groundClearance + 0.38, z));
    [cabinWidth / 2 + 0.09, -cabinWidth / 2 - 0.09].forEach(z => createMesh(createBox(0.16, 0.09, 0.055), matCabinDark, cabinX + cabinLength * 0.2, groundClearance + cabinHeight * 0.72, z));
    createMesh(createBox(cabinLength * 0.4, 0.06, cabinWidth * 0.35), matMetal, cabinX, groundClearance + cabinHeight + 0.03, 0);

    addWheel(cabinX + cabinLength * 0.24, wheelY, width / 2 + wheelThickness * 0.54);
    addWheel(cabinX + cabinLength * 0.24, wheelY, -width / 2 - wheelThickness * 0.54);
    addWheel(-length / 2 + 0.22, wheelY, width / 2 + wheelThickness * 0.54);
    addWheel(-length / 2 + 0.22, wheelY, -width / 2 - wheelThickness * 0.54);
    [cabinWidth * 0.34, -cabinWidth * 0.34].forEach(z => createMesh(createBox(0.04, 0.11, 0.16), matBrake, cabinX - cabinLength / 2, groundClearance + cabinHeight * 0.38, z));

  } else if (vehicleType === 'van') {
    createMesh(createBox(cabinLength, cabinHeight, cabinWidth), matCabin, cabinX, groundClearance + cabinHeight / 2, 0);
    createMesh(createBox(cabinLength * 0.65, 0.07, cabinWidth * 0.96), matCabin, cabinX, groundClearance + cabinHeight, 0);
    createMesh(createBox(cabinLength * 0.58, cabinHeight * 0.49, cabinWidth * 0.9), matWindow, cabinX + cabinLength * 0.04, groundClearance + cabinHeight * 0.68, 0);
    createMesh(createBox(cabinLength * 0.3, cabinHeight * 0.28, 0.04), matWindow, cabinX - cabinLength * 0.07, groundClearance + cabinHeight * 0.72, cabinWidth / 2);
    createMesh(createBox(cabinLength * 0.3, cabinHeight * 0.28, 0.04), matWindow, cabinX - cabinLength * 0.07, groundClearance + cabinHeight * 0.72, -cabinWidth / 2);
    createMesh(createBox(0.13, 0.52, cabinWidth * 1.02), matBumper, cabinX + cabinLength / 2 + 0.065, groundClearance + 0.26, 0);
    createMesh(createBox(0.07, 0.3, cabinWidth * 0.7), matGrill, cabinX + cabinLength / 2 + 0.05, groundClearance + 0.28, 0);
    [cabinWidth * 0.37, -cabinWidth * 0.37].forEach(z => createMesh(createBox(0.065, 0.22, 0.25), matLight, cabinX + cabinLength / 2 + 0.04, groundClearance + 0.55, z));
    [cabinWidth / 2 + 0.12, -cabinWidth / 2 - 0.12].forEach(z => createMesh(createBox(0.21, 0.13, 0.07), matCabinDark, cabinX + cabinLength * 0.22, groundClearance + cabinHeight * 0.76, z));

    addWheel(cabinX + cabinLength * 0.27, wheelY, width / 2 + wheelThickness * 0.58);
    addWheel(cabinX + cabinLength * 0.27, wheelY, -width / 2 - wheelThickness * 0.58);
    addWheel(-length / 2 + 0.2, wheelY, width / 2 + wheelThickness * 0.58);
    addWheel(-length / 2 + 0.2, wheelY, -width / 2 - wheelThickness * 0.58);
    [cabinWidth * 0.35, -cabinWidth * 0.35].forEach(z => createMesh(createBox(0.05, 0.14, 0.19), matBrake, cabinX - cabinLength / 2 - 0.01, groundClearance + cabinHeight * 0.4, z));

  } else {
    const isSemiTruck = (vehicleType === 'semi' || vehicleType === 'sider' || vehicleType === 'ddeck');
    createMesh(createBox(cabinLength, cabinHeight, cabinWidth), matCabin, cabinX, groundClearance + cabinHeight / 2, 0);

    if (isSemiTruck) {
      createMesh(createBox(cabinLength * 0.52, cabinHeight * 0.24, cabinWidth * 0.97), matCabinDark, cabinX - cabinLength * 0.19, groundClearance + cabinHeight * 0.88, 0);
    }

    createMesh(createBox(cabinLength, 0.07, cabinWidth * 0.93), matMetal, cabinX, groundClearance + cabinHeight + 0.04, 0);
    createMesh(createBox(0.07, cabinHeight * 0.45, cabinWidth * 0.87), matWindow, cabinX + cabinLength / 2, groundClearance + cabinHeight * 0.71, 0);
    createMesh(createBox(cabinLength * 0.44, cabinHeight * 0.3, 0.06), matWindow, cabinX + cabinLength * 0.04, groundClearance + cabinHeight * 0.73, cabinWidth / 2);
    createMesh(createBox(cabinLength * 0.44, cabinHeight * 0.3, 0.06), matWindow, cabinX + cabinLength * 0.04, groundClearance + cabinHeight * 0.73, -cabinWidth / 2);
    createMesh(createBox(0.2, 0.62, cabinWidth * 1.04), matBumper, cabinX + cabinLength / 2 + 0.1, groundClearance + 0.31, 0);
    createMesh(createBox(0.065, 0.085, cabinWidth * 0.9), matChrome, cabinX + cabinLength / 2 + 0.115, groundClearance + 0.54, 0);
    createMesh(createBox(0.065, 0.085, cabinWidth * 0.9), matChrome, cabinX + cabinLength / 2 + 0.115, groundClearance + 0.28, 0);

    for (let grillIdx = 0; grillIdx < 6; grillIdx++) {
      createMesh(createBox(0.065, 0.046, cabinWidth * 0.74), matGrill, cabinX + cabinLength / 2 + 0.04, groundClearance + 0.15 + grillIdx * 0.068, 0);
    }

    [cabinWidth * 0.37, -cabinWidth * 0.37].forEach(z => createMesh(createBox(0.075, 0.21, 0.28), matLight, cabinX + cabinLength / 2 + 0.05, groundClearance + 0.53, z));
    [cabinWidth * 0.2, -cabinWidth * 0.2].forEach(z => createMesh(createBox(0.055, 0.09, 0.15), matLight, cabinX + cabinLength / 2 + 0.045, groundClearance + 0.16, z));
    createMesh(createBox(cabinWidth * 0.85, 0.06, 0.08), matChrome, cabinX, groundClearance + cabinHeight + 0.02, 0);

    [cabinWidth / 2 + 0.14, -cabinWidth / 2 - 0.14].forEach(z => {
      createMesh(createBox(0.06, 0.35, 0.055), matChrome, cabinX + cabinLength * 0.22, groundClearance + cabinHeight * 0.67, z > 0 ? cabinWidth / 2 + 0.05 : -cabinWidth / 2 - 0.05);
      createMesh(createBox(0.26, 0.17, 0.085), matCabinDark, cabinX + cabinLength * 0.18, groundClearance + cabinHeight * 0.79, z);
    });

    [cabinWidth * 0.36, -cabinWidth * 0.36].forEach(z => createMesh(createCylinder(0.075, cabinHeight * 0.52, 10), matExhaust, cabinX - cabinLength * 0.24, groundClearance + cabinHeight + cabinHeight * 0.26, z));

    createMesh(createBox(1.05, 0.43, 0.31), matMetal, cabinX - cabinLength * 0.08, groundClearance + 0.22, cabinWidth / 2 + 0.17);
    createMesh(createBox(1.05, 0.43, 0.31), matMetal, cabinX - cabinLength * 0.08, groundClearance + 0.22, -cabinWidth / 2 - 0.17);

    [0.2, 0.38].forEach(stepY => {
      createMesh(createBox(0.3, 0.04, 0.25), matChrome, cabinX + cabinLength * 0.24, stepY, cabinWidth / 2 + 0.14);
      createMesh(createBox(0.3, 0.04, 0.25), matChrome, cabinX + cabinLength * 0.24, stepY, -cabinWidth / 2 - 0.14);
    });

    if (isSemiTruck) {
      createMesh(createBox(0.88, 0.21, 0.92), matMetal, cabinX - cabinLength * 0.54, groundClearance + 0.075, 0);
      createMesh(createBox(0.88, 0.06, 0.92), matChrome, cabinX - cabinLength * 0.54, groundClearance + 0.17, 0);
    }

    [cabinWidth * 0.39, -cabinWidth * 0.39].forEach(z => createMesh(createBox(0.055, 0.15, 0.21), matBrake, cabinX - cabinLength / 2 - 0.02, groundClearance + 0.46, z));

    addWheel(cabinX + cabinLength * 0.23, wheelY, width / 2 + wheelThickness * 0.64);
    addWheel(cabinX + cabinLength * 0.23, wheelY, -width / 2 - wheelThickness * 0.64);

    if (isSemiTruck) {
      addDoubleWheel(cabinX - cabinLength * 0.27, wheelY, width / 2 + wheelThickness * 0.72);
      addDoubleWheel(cabinX - cabinLength * 0.27, wheelY, -width / 2 - wheelThickness * 0.72);

      const numAxles = vehicleConfig.L > 12 ? 3 : 2;
      for (let axleIdx = 0; axleIdx < numAxles; axleIdx++) {
        addDoubleWheel(-length / 2 + 0.65 + axleIdx * 0.75, wheelY, width / 2 + wheelThickness * 0.72);
        addDoubleWheel(-length / 2 + 0.65 + axleIdx * 0.75, wheelY, -width / 2 - wheelThickness * 0.72);
      }
    } else {
      addDoubleWheel(-length / 2 + 0.82, wheelY, width / 2 + wheelThickness * 0.64);
      addDoubleWheel(-length / 2 + 0.82, wheelY, -width / 2 - wheelThickness * 0.64);
      addDoubleWheel(-length / 2 + 1.54, wheelY, width / 2 + wheelThickness * 0.64);
      addDoubleWheel(-length / 2 + 1.54, wheelY, -width / 2 - wheelThickness * 0.64);
    }
  }

  // --- Double Deck / Sider Configs ---
  if (vehicleType === 'ddeck') {
    const deckMiddleY = groundClearance + height * 0.475 + 0.06;
    createMesh(createBox(length, 0.12, width), matFloor, 0, deckMiddleY - 0.06, 0);
    const matPlanksDouble = createMaterialPhong(0x7a5218, 8);
    for (let deckPlankX = -length / 2 + 0.3; deckPlankX < length / 2 - 0.1; deckPlankX += 0.3) {
      const deckPlank = new THREE.Mesh(createBox(0.015, 0.13, width), matPlanksDouble);
      deckPlank.position.set(deckPlankX, deckMiddleY, 0);
      sceneState.vehGrp.add(deckPlank);
    }
    createMesh(createBox(length + 0.01, 0.065, 0.065), matFrame, 0, deckMiddleY, width / 2);
    createMesh(createBox(length + 0.01, 0.065, 0.065), matFrame, 0, deckMiddleY, -width / 2);
  }

  if (vehicleType === 'sider') {
    const matCurtain = new THREE.MeshPhongMaterial({ color: 0x1133aa, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false });
    createMesh(createBox(length + 0.04, 0.065, 0.065), matChrome, 0, groundClearance + height + 0.065, width / 2 + 0.03);
    createMesh(createBox(length + 0.04, 0.065, 0.065), matChrome, 0, groundClearance + height + 0.065, -width / 2 - 0.03);
    createMesh(createBox(length + 0.04, 0.04, 0.04), matMetal, 0, groundClearance, width / 2 + 0.03);
    createMesh(createBox(length + 0.04, 0.04, 0.04), matMetal, 0, groundClearance, -width / 2 - 0.03);
    const curtainGeo = new THREE.BoxGeometry(length, height, 0.015);
    [width / 2 + 0.01, -width / 2 - 0.01].forEach(z => {
      const curtainMesh = new THREE.Mesh(curtainGeo, matCurtain);
      curtainMesh.position.set(0, cargoBayYCenter, z);
      sceneState.vehGrp.add(curtainMesh);
    });
  }

  [width / 2 * 0.63, -width / 2 * 0.63].forEach(z => createMesh(createBox(0.055, 0.17, 0.23), matBrake, -length / 2 - 0.02, groundClearance + height * 0.52, z));
  createMesh(createBox(0.025, 0.06, width * 0.7), matChrome, -length / 2 - 0.02, groundClearance + 0.22, 0);
};

export const placeCargos = (vehicleConfig, cargosList, sceneState, selectedCargoId, THREE) => {
  const groundClearance = getGC(vehicleConfig.type);
  const cargoUnits = [];

  cargosList.forEach(cargo => {
    for (let quantityIndex = 0; quantityIndex < cargo.qty; quantityIndex++) {
      cargoUnits.push({
        id: cargo.id,
        name: cargo.name,
        length: cargo.l,
        width: cargo.w,
        height: cargo.h,
        color: cargo.color,
        label: cargo.name + (cargo.qty > 1 ? ' #' + (quantityIndex + 1) : ''),
        unitIdx: quantityIndex
      });
    }
  });

  const placeOnDeck = (deckUnits, bayLength, bayWidth, bayHeight, floorY) => {
    let currentX = -bayLength / 2 + GAP;
    let currentZ = -bayWidth / 2 + GAP;
    let maxRowLength = 0;
    let currentY = floorY + GAP;

    deckUnits.forEach(cargoUnit => {
      const cLength = cargoUnit.length;
      const cWidth = cargoUnit.width;
      const cHeight = cargoUnit.height;

      if (currentZ + cWidth > bayWidth / 2 - GAP) {
        currentX += maxRowLength + GAP;
        currentZ = -bayWidth / 2 + GAP;
        maxRowLength = 0;
      }

      let cargoX = currentX + cLength / 2;
      let cargoY = currentY + cHeight / 2;
      let cargoZ = currentZ + cWidth / 2;

      const positionKey = cargoUnit.id + '_' + cargoUnit.unitIdx;

      if (sceneState.posOv[positionKey]) {
        cargoX = sceneState.posOv[positionKey].x;
        cargoY = sceneState.posOv[positionKey].y;
        cargoZ = sceneState.posOv[positionKey].z;
      }

      const isInsideBay = (currentX + cLength <= bayLength / 2 + 0.015) &&
                          (currentZ + cWidth <= bayWidth / 2 + 0.015) &&
                          (currentY + cHeight <= floorY + bayHeight + 0.015);

      const cargoColor = new THREE.Color(cargoUnit.color);

      const cargoGeometry = new THREE.BoxGeometry(cLength, cHeight, cWidth);
      const cargoMaterial = new THREE.MeshPhongMaterial({
        color: cargoColor,
        transparent: true,
        opacity: isInsideBay ? 0.88 : 0.38,
        shininess: 85,
        specular: new THREE.Color(0.15, 0.15, 0.15),
        emissive: (selectedCargoId === cargoUnit.id) ? new THREE.Color(0, 0.05, 0.12) : (isInsideBay ? new THREE.Color(0, 0, 0) : new THREE.Color(0.22, 0, 0))
      });

      const cargoMesh = new THREE.Mesh(cargoGeometry, cargoMaterial);
      cargoMesh.position.set(cargoX, cargoY, cargoZ);
      cargoMesh.castShadow = true;
      cargoMesh.receiveShadow = true;
      cargoMesh.frustumCulled = false;
      cargoMesh.userData = { movable: true, cid: cargoUnit.id, label: cargoUnit.label, unitIdx: cargoUnit.unitIdx, posKey: positionKey, inBay: isInsideBay };
      sceneState.cargoGrp.add(cargoMesh);

      const edgeGeometry = new THREE.EdgesGeometry(cargoGeometry);
      const edgeMaterial = new THREE.LineBasicMaterial({ color: cargoColor, transparent: true, opacity: isInsideBay ? 0.95 : 0.35 });
      const edgeLines = new THREE.LineSegments(edgeGeometry, edgeMaterial);
      edgeLines.position.copy(cargoMesh.position);
      edgeLines.frustumCulled = false;
      edgeLines.userData = { linkedTo: cargoMesh.uuid };
      sceneState.cargoGrp.add(edgeLines);

      const topColor = new THREE.Color(cargoUnit.color);
      topColor.lerp(new THREE.Color(1, 1, 1), 0.4);
      const topGeometry = new THREE.PlaneGeometry(cLength - 0.01, cWidth - 0.01);
      const topMaterial = new THREE.MeshBasicMaterial({ color: topColor, transparent: true, opacity: isInsideBay ? 0.25 : 0.08, side: THREE.DoubleSide });
      const topFace = new THREE.Mesh(topGeometry, topMaterial);
      topFace.rotation.x = -Math.PI / 2;
      topFace.position.set(cargoX, cargoY + cHeight / 2 + 0.003, cargoZ);
      topFace.frustumCulled = false;
      topFace.userData = { topOf: cargoMesh.uuid };
      sceneState.cargoGrp.add(topFace);

      const frontColor = new THREE.Color(cargoUnit.color);
      frontColor.lerp(new THREE.Color(1, 1, 1), 0.18);
      const frontGeometry = new THREE.PlaneGeometry(cLength - 0.01, cHeight - 0.01);
      const frontMaterial = new THREE.MeshBasicMaterial({ color: frontColor, transparent: true, opacity: isInsideBay ? 0.12 : 0.04, side: THREE.DoubleSide });
      const frontFace = new THREE.Mesh(frontGeometry, frontMaterial);
      frontFace.position.set(cargoX, cargoY, cargoZ + cWidth / 2 + 0.003);
      frontFace.frustumCulled = false;
      sceneState.cargoGrp.add(frontFace);

      maxRowLength = Math.max(maxRowLength, cLength);
      currentZ += cWidth + GAP;
    });
  };

  if (vehicleConfig.type === 'ddeck') {
    const deckHeight = vehicleConfig.H * 0.475 - 0.08;
    const halfUnits = Math.ceil(cargoUnits.length / 2);
    placeOnDeck(cargoUnits.slice(0, halfUnits), vehicleConfig.L, vehicleConfig.W, deckHeight, groundClearance);
    placeOnDeck(cargoUnits.slice(halfUnits), vehicleConfig.L, vehicleConfig.W, deckHeight, groundClearance + vehicleConfig.H * 0.475 + 0.08);
  } else {
    placeOnDeck(cargoUnits, vehicleConfig.L, vehicleConfig.W, vehicleConfig.H, groundClearance);
  }
};
