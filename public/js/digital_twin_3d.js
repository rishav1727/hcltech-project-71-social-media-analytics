// ═══════════════════════════════════════════════════════════════
// ContractCommand — 3D Tactical Digital Twins Module (Three.js WebGL)
// ═══════════════════════════════════════════════════════════════

const DigitalTwin3D = {
  activeModel: 'radar',
  wireframe: false,
  autoRotate: true,
  radarSweep: true,
  scene: null,
  camera: null,
  renderer: null,
  currentMeshGroup: null,
  animationId: null,

  modelsData: {
    radar: {
      name: 'AN/TPS-80 G/ATOR Phased-Array Radar',
      contractNumber: 'W911NF-26-C-0001',
      contractor: 'Northstar Defense Systems (VND-001)',
      value: '₹45,75,00,000',
      classification: 'CONFIDENTIAL',
      trl: 'TRL 9 (Full Rate Production)',
      subsystems: [
        { name: 'GaN AESA Antenna Array', status: 'Optimal', temp: '42°C', spec: 'Active Electronically Scanned S-Band, 360° coverage' },
        { name: 'Hydraulic Pedestal & Leveling', status: 'Locked', temp: '28°C', spec: 'Deployable in under 45 minutes by 4 crew' },
        { name: 'Digital Signal Processor (DSP)', status: 'Active', temp: '38°C', spec: 'Real-time multi-mission fire control and air surveillance' },
        { name: 'Tactical Data Link Link-16', status: 'Encrypted', temp: '31°C', spec: 'Interoperable with Aegis, Patriot, and F-35 platforms' },
      ],
    },
    fighter: {
      name: 'F-35 Block 4 Stealth Avionics & Airframe',
      contractNumber: 'FA8601-26-D-0042',
      contractor: 'Pacific Aerospace Corp (VND-002)',
      value: '₹28,90,00,000',
      classification: 'SECRET // NOFORN',
      trl: 'TRL 8 (Integration & Flight Test)',
      subsystems: [
        { name: 'AN/APG-85 Active Radar', status: 'Active', temp: '48°C', spec: 'Next-Gen GaN multi-target tracking & EW' },
        { name: 'Pratt & Whitney F135 Vector Engine', status: 'Nominal', temp: '680°C', spec: '43,000 lbf thrust with low radar cross-section' },
        { name: 'Electro-Optical Distributed Aperture', status: 'Calibrated', temp: '22°C', spec: '360° spherical situational awareness' },
        { name: 'Carbon Composite Radar Absorbing Skin', status: 'Intact', temp: '19°C', spec: 'Low Observable stealth coating' },
      ],
    },
    destroyer: {
      name: 'DDG-51 Flight III Guided Missile Destroyer',
      contractNumber: 'N00024-26-C-5501',
      contractor: 'Aurora Maritime Solutions (VND-006)',
      value: '₹34,10,00,000',
      classification: 'UNCLASSIFIED // FOUO',
      trl: 'TRL 9 (Active Fleet Operations)',
      subsystems: [
        { name: 'AN/SPY-6(V)1 Air & Missile Defense Radar', status: 'Online', temp: '36°C', spec: '35x sensitivity improvement over legacy SPY-1D' },
        { name: 'Mk 41 Vertical Launch System (96 cells)', status: 'Armed', temp: '24°C', spec: 'SM-2, SM-3, SM-6, Tomahawk, and ESSM capable' },
        { name: 'General Electric LM2500 Gas Turbines', status: 'Running', temp: '320°C', spec: '100,000 total shaft horsepower, 30+ knots' },
        { name: 'Aegis Weapon System Baseline 10', status: 'Synchronized', temp: '26°C', spec: 'Cooperative Engagement Capability (CEC)' },
      ],
    },
    satcom: {
      name: 'WGS-11+ SATCOM Ground Transportable Terminal',
      contractNumber: 'FA8604-25-D-0180',
      contractor: 'Northstar Defense Systems (VND-001)',
      value: '₹15,80,00,000',
      classification: 'CONFIDENTIAL',
      trl: 'TRL 9 (Deployed)',
      subsystems: [
        { name: 'Carbon-Fiber Parabolic Dish (4.2m)', status: 'Tracking', temp: '18°C', spec: 'Dual X-band & Ka-band simultaneous feed' },
        { name: 'Solid State High Power Amplifier (SSPA)', status: 'Transmit 400W', temp: '54°C', spec: 'Anti-jamming spread spectrum capability' },
        { name: 'Automated Satellite Acquisition Motor', status: 'Locked', temp: '26°C', spec: 'Auto-acquisition in under 3 minutes' },
        { name: 'Type-1 NSA Cryptographic Unit', status: 'Key Loaded', temp: '25°C', spec: 'HAIPE v3.0 certified military encryption' },
      ],
    },
  },

  async render(container) {
    Utils.sound('whoosh');
    container.innerHTML = `
      <div class="digital-twin-page">
        <!-- 3D Header & Tactical Controls -->
        <div class="dt-header">
          <div>
            <h2 class="dt-title">Tactical 3D Digital Twin Viewer</h2>
            <p class="text-secondary" style="font-size: 0.85rem;">Interactive WebGL Hardware Telemetry & Contract Asset Inspection</p>
          </div>

          <!-- Model Switcher Buttons -->
          <div class="dt-model-selector">
            <button class="btn btn-sm ${this.activeModel === 'radar' ? 'btn-primary' : 'btn-secondary'}" onclick="DigitalTwin3D.switchModel('radar')">
              📡 Radar (G/ATOR)
            </button>
            <button class="btn btn-sm ${this.activeModel === 'fighter' ? 'btn-primary' : 'btn-secondary'}" onclick="DigitalTwin3D.switchModel('fighter')">
              ✈️ Stealth Fighter (F-35)
            </button>
            <button class="btn btn-sm ${this.activeModel === 'destroyer' ? 'btn-primary' : 'btn-secondary'}" onclick="DigitalTwin3D.switchModel('destroyer')">
              🚢 Destroyer (DDG-51)
            </button>
            <button class="btn btn-sm ${this.activeModel === 'satcom' ? 'btn-primary' : 'btn-secondary'}" onclick="DigitalTwin3D.switchModel('satcom')">
              🛰️ SATCOM Terminal
            </button>
          </div>
        </div>

        <!-- 3D Canvas + Telemetry HUD Layout -->
        <div class="dt-viewport-grid">
          <!-- 3D WebGL Canvas Container -->
          <div class="card dt-canvas-card">
            <div class="dt-hud-overlay">
              <div class="dt-hud-left">
                <span class="badge badge-primary font-mono" id="dt-hud-active-name">AN/TPS-80 G/ATOR</span>
                <span class="badge badge-neutral font-mono">SYS-STATUS: OPTIMAL</span>
              </div>
              <div class="dt-hud-right">
                <button class="btn-icon" id="dt-toggle-wireframe" title="Toggle Wireframe Matrix" onclick="DigitalTwin3D.toggleWireframe()">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                </button>
                <button class="btn-icon" id="dt-toggle-rotate" title="Toggle Auto-Rotation" onclick="DigitalTwin3D.toggleRotation()">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
                </button>
                <button class="btn-icon" title="Reset Camera" onclick="DigitalTwin3D.resetCamera()">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>
                </button>
              </div>
            </div>

            <!-- 3D Render Canvas -->
            <div id="threejs-canvas-wrapper" style="width: 100%; height: 500px; position: relative; background: #000000; border-radius: 8px; overflow: hidden; cursor: grab;"></div>
            
            <div class="dt-viewport-hint">
              <span>🖱️ Drag to rotate 360° | Scroll to Zoom | Click Subsystems to Inspect</span>
            </div>
          </div>

          <!-- Telemetry & Subsystems Panel -->
          <div class="dt-side-panel">
            <!-- Contract Binding Info -->
            <div class="card" style="margin-bottom: 1rem;">
              <div class="card-header">
                <h3 class="card-title" id="dt-model-heading">Contract Details</h3>
                <span class="badge badge-success font-mono" id="dt-trl-badge">TRL 9</span>
              </div>
              <div class="card-body">
                <div class="detail-grid" style="grid-template-columns: 1fr; gap: 0.75rem;">
                  <div class="detail-item">
                    <span class="detail-label">Defense Contract #</span>
                    <span class="detail-value font-mono text-blue" id="dt-contract-num">W911NF-26-C-0001</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Prime Contractor</span>
                    <span class="detail-value font-bold" id="dt-contractor">Northstar Defense Systems</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Obligated Value</span>
                    <span class="detail-value text-emerald font-bold" id="dt-value">₹45,75,00,000</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Security Classification</span>
                    <span class="detail-value" id="dt-classification">CONFIDENTIAL</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Subsystem Telemetry Nodes -->
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Digital Twin Subsystems</h3>
                <span class="text-xs text-muted">Real-Time Telemetry</span>
              </div>
              <div class="card-body" id="dt-subsystems-list">
                <!-- Dynamically rendered -->
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.initThreeScene();
    this.updateInfoPanel();
  },

  switchModel(modelKey) {
    Utils.sound('click');
    this.activeModel = modelKey;

    // Update buttons
    document.querySelectorAll('.dt-model-selector button').forEach(btn => {
      btn.className = 'btn btn-sm btn-secondary';
    });
    event.currentTarget.className = 'btn btn-sm btn-primary';

    this.buildCurrentModel();
    this.updateInfoPanel();
    Utils.toast(`Loaded 3D Twin: ${this.modelsData[modelKey].name}`, 'info');
  },

  toggleWireframe() {
    Utils.sound('click');
    this.wireframe = !this.wireframe;
    if (this.currentMeshGroup) {
      this.currentMeshGroup.traverse(child => {
        if (child.isMesh && child.material) {
          child.material.wireframe = this.wireframe;
        }
      });
    }
    Utils.toast(`Wireframe Matrix: ${this.wireframe ? 'ON' : 'OFF'}`, 'info');
  },

  toggleRotation() {
    Utils.sound('click');
    this.autoRotate = !this.autoRotate;
    Utils.toast(`Auto-Rotation: ${this.autoRotate ? 'ON' : 'OFF'}`, 'info');
  },

  resetCamera() {
    Utils.sound('click');
    if (this.camera) {
      this.camera.position.set(0, 5, 12);
      this.camera.lookAt(0, 0, 0);
    }
  },

  updateInfoPanel() {
    const data = this.modelsData[this.activeModel];
    if (!data) return;

    const nameEl = document.getElementById('dt-hud-active-name');
    const headEl = document.getElementById('dt-model-heading');
    const trlEl = document.getElementById('dt-trl-badge');
    const numEl = document.getElementById('dt-contract-num');
    const contEl = document.getElementById('dt-contractor');
    const valEl = document.getElementById('dt-value');
    const clsEl = document.getElementById('dt-classification');
    const subList = document.getElementById('dt-subsystems-list');

    if (nameEl) nameEl.textContent = data.name;
    if (headEl) headEl.textContent = data.name;
    if (trlEl) trlEl.textContent = data.trl;
    if (numEl) numEl.textContent = data.contractNumber;
    if (contEl) contEl.textContent = data.contractor;
    if (valEl) valEl.textContent = data.value;
    if (clsEl) clsEl.textContent = data.classification;

    if (subList) {
      subList.innerHTML = data.subsystems.map((sub, i) => `
        <div class="dt-subsystem-card" onclick="DigitalTwin3D.highlightSubsystem(${i})">
          <div class="dt-subsystem-header">
            <span class="dt-subsystem-title">⚙️ ${sub.name}</span>
            <span class="badge badge-sm badge-success">${sub.status}</span>
          </div>
          <p class="text-xs text-secondary" style="margin: 4px 0;">${sub.spec}</p>
          <div class="dt-subsystem-meta">
            <span class="text-muted text-xs">Core Temp: <strong>${sub.temp}</strong></span>
            <span class="text-xs text-blue" style="cursor: pointer;">Focus 3D View →</span>
          </div>
        </div>
      `).join('');
    }
  },

  highlightSubsystem(index) {
    Utils.sound('click');
    if (!this.camera || !this.currentMeshGroup) return;

    // Small camera nudge and rotation response
    this.currentMeshGroup.rotation.y += Math.PI / 4;
    Utils.toast(`Focused on Subsystem [${index + 1}]`, 'info');
  },

  initThreeScene() {
    const container = document.getElementById('threejs-canvas-wrapper');
    if (!container) return;

    // Clean up prior animation if any
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    if (!window.THREE) {
      container.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;height:100%;color:#ffffff;text-align:center;padding:2rem;">
          <div>
            <h3>3D Engine Loading</h3>
            <p class="text-muted">Initializing WebGL Canvas...</p>
          </div>
        </div>
      `;
      return;
    }

    const THREE = window.THREE;
    const width = container.clientWidth || 700;
    const height = container.clientHeight || 500;

    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050505);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(0, 5, 12);
    this.camera.lookAt(0, 0, 0);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio || 1);
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // 4. Lighting (Stealth Monochrome Palette with High Contrast)
    const ambientLight = new THREE.AmbientLight(0x404040, 1.8);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.2);
    dirLight1.position.set(8, 14, 10);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x888888, 1.2);
    dirLight2.position.set(-8, -6, -8);
    this.scene.add(dirLight2);

    // 5. Tactical Ground Grid Matrix
    const gridHelper = new THREE.GridHelper(24, 24, 0xffffff, 0x222222);
    gridHelper.position.y = -2;
    this.scene.add(gridHelper);

    // 6. Build the initial model
    this.buildCurrentModel();

    // 7. Mouse Orbit Drag Control
    let isDragging = false;
    let prevMousePos = { x: 0, y: 0 };

    container.addEventListener('mousedown', e => {
      isDragging = true;
      prevMousePos = { x: e.clientX, y: e.clientY };
      container.style.cursor = 'grabbing';
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
      if (container) container.style.cursor = 'grab';
    });

    container.addEventListener('mousemove', e => {
      if (!isDragging || !this.currentMeshGroup) return;
      const deltaX = e.clientX - prevMousePos.x;
      const deltaY = e.clientY - prevMousePos.y;

      this.currentMeshGroup.rotation.y += deltaX * 0.008;
      this.currentMeshGroup.rotation.x += deltaY * 0.008;

      prevMousePos = { x: e.clientX, y: e.clientY };
    });

    container.addEventListener('wheel', e => {
      e.preventDefault();
      if (!this.camera) return;
      this.camera.position.z += e.deltaY * 0.01;
      this.camera.position.z = Math.max(5, Math.min(25, this.camera.position.z));
    }, { passive: false });

    // Handle Window Resize
    window.addEventListener('resize', () => {
      if (!this.renderer || !this.camera || !container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      this.camera.aspect = newW / newH;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(newW, newH);
    });

    // 8. Animation Loop
    const animate = () => {
      this.animationId = requestAnimationFrame(animate);

      if (this.currentMeshGroup && this.autoRotate) {
        this.currentMeshGroup.rotation.y += 0.005;
      }

      // Animated secondary parts (like radar dish rotation)
      if (this.currentMeshGroup && this.currentMeshGroup.userData.rotor) {
        this.currentMeshGroup.userData.rotor.rotation.y += 0.02;
      }

      this.renderer.render(this.scene, this.camera);
    };

    animate();
  },

  buildCurrentModel() {
    if (!this.scene) return;
    const THREE = window.THREE;

    // Remove old model group
    if (this.currentMeshGroup) {
      this.scene.remove(this.currentMeshGroup);
      this.currentMeshGroup = null;
    }

    const group = new THREE.Group();
    this.currentMeshGroup = group;

    // Shared Materials (Black & White Monochromatic Palette)
    const matDarkArmored = new THREE.MeshStandardMaterial({
      color: 0x181818,
      metalness: 0.85,
      roughness: 0.25,
      wireframe: this.wireframe,
    });

    const matWhiteAccent = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.5,
      roughness: 0.2,
      wireframe: this.wireframe,
    });

    const matGlassCanopy = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.85,
      transparent: true,
      opacity: 0.7,
      wireframe: this.wireframe,
    });

    const matEmissiveWhite = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.6,
      wireframe: this.wireframe,
    });

    // ─── MODEL 1: AN/TPS-80 G/ATOR RADAR ──────────────────────
    if (this.activeModel === 'radar') {
      // Chassis Base
      const baseGeo = new THREE.BoxGeometry(4, 0.8, 3.2);
      const baseMesh = new THREE.Mesh(baseGeo, matDarkArmored);
      baseMesh.position.y = -1.2;
      group.add(baseMesh);

      // 4 Heavy Outriggers
      for (let i = -1; i <= 1; i += 2) {
        for (let j = -1; j <= 1; j += 2) {
          const legGeo = new THREE.CylinderGeometry(0.12, 0.15, 1.2, 8);
          const leg = new THREE.Mesh(legGeo, matWhiteAccent);
          leg.position.set(i * 2.2, -1.5, j * 1.8);
          group.add(leg);
        }
      }

      // Turntable Pivot Pedestal
      const pedestalGeo = new THREE.CylinderGeometry(0.9, 1.2, 1.2, 16);
      const pedestal = new THREE.Mesh(pedestalGeo, matDarkArmored);
      pedestal.position.y = -0.3;
      group.add(pedestal);

      // Rotating Rotor Head
      const rotor = new THREE.Group();
      rotor.position.y = 0.4;

      // Phased Array Antenna Backplate
      const antennaBackGeo = new THREE.BoxGeometry(3.6, 2.6, 0.35);
      const antennaBack = new THREE.Mesh(antennaBackGeo, matDarkArmored);
      antennaBack.position.set(0, 1.2, 0);
      antennaBack.rotation.x = -0.15; // Tactical tilt
      rotor.add(antennaBack);

      // Phased Array Active Face (AESA Grid)
      const faceGeo = new THREE.PlaneGeometry(3.3, 2.3, 12, 8);
      const faceMesh = new THREE.Mesh(faceGeo, matEmissiveWhite);
      faceMesh.position.set(0, 1.2, 0.19);
      faceMesh.rotation.x = -0.15;
      rotor.add(faceMesh);

      // Electronics Cabinet
      const cabinetGeo = new THREE.BoxGeometry(1.6, 1.2, 1.4);
      const cabinet = new THREE.Mesh(cabinetGeo, matWhiteAccent);
      cabinet.position.set(0, 0.3, -0.6);
      rotor.add(cabinet);

      group.add(rotor);
      group.userData.rotor = rotor;
    }

    // ─── MODEL 2: F-35 STEALTH FIGHTER ────────────────────────
    else if (this.activeModel === 'fighter') {
      // Fuselage (Sleek aerodynamic body)
      const bodyGeo = new THREE.ConeGeometry(0.8, 5.5, 6);
      const body = new THREE.Mesh(bodyGeo, matDarkArmored);
      body.rotation.x = Math.PI / 2;
      body.scale.set(1.4, 1.0, 0.45);
      group.add(body);

      // Cockpit Canopy
      const canopyGeo = new THREE.SphereGeometry(0.45, 16, 16);
      const canopy = new THREE.Mesh(canopyGeo, matGlassCanopy);
      canopy.scale.set(0.7, 0.5, 1.8);
      canopy.position.set(0, 0.35, 0.7);
      group.add(canopy);

      // Delta Main Wings
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 1.2);
      wingShape.lineTo(3.8, -1.8);
      wingShape.lineTo(2.8, -2.4);
      wingShape.lineTo(0, -1.6);
      wingShape.lineTo(-2.8, -2.4);
      wingShape.lineTo(-3.8, -1.8);
      wingShape.closePath();

      const extrudeSettings = { depth: 0.08, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.03, bevelThickness: 0.03 };
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, extrudeSettings);
      const wings = new THREE.Mesh(wingGeo, matWhiteAccent);
      wings.rotation.x = Math.PI / 2;
      wings.position.set(0, 0, 0);
      group.add(wings);

      // Twin Canted Vertical Rudders
      for (let side of [-1, 1]) {
        const finGeo = new THREE.BoxGeometry(0.06, 1.4, 1.2);
        const fin = new THREE.Mesh(finGeo, matDarkArmored);
        fin.position.set(side * 1.1, 0.7, -1.8);
        fin.rotation.z = side * -0.35; // Canted outward
        group.add(fin);
      }

      // Engine Vectoring Nozzle (Emissive exhaust)
      const nozzleGeo = new THREE.CylinderGeometry(0.35, 0.4, 0.6, 16);
      const nozzle = new THREE.Mesh(nozzleGeo, matEmissiveWhite);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(0, 0, -2.9);
      group.add(nozzle);
    }

    // ─── MODEL 3: DDG-51 DESTROYER ────────────────────────────
    else if (this.activeModel === 'destroyer') {
      // Hull
      const hullGeo = new THREE.BoxGeometry(1.6, 1.4, 8.5);
      const hull = new THREE.Mesh(hullGeo, matDarkArmored);
      hull.position.set(0, -0.6, 0);
      group.add(hull);

      // Bow Chisel Wedge
      const bowGeo = new THREE.ConeGeometry(0.8, 2.2, 4);
      const bow = new THREE.Mesh(bowGeo, matWhiteAccent);
      bow.rotation.x = -Math.PI / 2;
      bow.rotation.y = Math.PI / 4;
      bow.scale.set(1.4, 1.0, 0.8);
      bow.position.set(0, -0.6, 4.8);
      group.add(bow);

      // Aegis Superstructure Bridge
      const bridgeGeo = new THREE.BoxGeometry(1.3, 1.2, 2.4);
      const bridge = new THREE.Mesh(bridgeGeo, matDarkArmored);
      bridge.position.set(0, 0.7, 1.2);
      group.add(bridge);

      // Mast / SPY-6 Phased Array Tower
      const mastGeo = new THREE.CylinderGeometry(0.3, 0.6, 2.2, 6);
      const mast = new THREE.Mesh(mastGeo, matWhiteAccent);
      mast.position.set(0, 2.0, 0.8);
      group.add(mast);

      // Forward 5-inch Gun Turret
      const turretGeo = new THREE.BoxGeometry(0.6, 0.4, 0.8);
      const turret = new THREE.Mesh(turretGeo, matEmissiveWhite);
      turret.position.set(0, 0.3, 3.4);
      group.add(turret);

      const barrelGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8);
      const barrel = new THREE.Mesh(barrelGeo, matWhiteAccent);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.3, 4.3);
      group.add(barrel);

      // Mk 41 VLS Deck Cells
      const vlsGeo = new THREE.BoxGeometry(1.0, 0.1, 1.2);
      const vls = new THREE.Mesh(vlsGeo, matEmissiveWhite);
      vls.position.set(0, 0.15, -2.4);
      group.add(vls);
    }

    // ─── MODEL 4: WGS-11+ SATCOM TERMINAL ─────────────────────
    else if (this.activeModel === 'satcom') {
      // Heavy Tripod Base
      for (let i = 0; i < 3; i++) {
        const angle = (i * 2 * Math.PI) / 3;
        const legGeo = new THREE.CylinderGeometry(0.1, 0.14, 2.4, 8);
        const leg = new THREE.Mesh(legGeo, matDarkArmored);
        leg.position.set(Math.cos(angle) * 1.5, -1.0, Math.sin(angle) * 1.5);
        leg.rotation.z = Math.cos(angle) * 0.4;
        leg.rotation.x = Math.sin(angle) * -0.4;
        group.add(leg);
      }

      // Central Column
      const colGeo = new THREE.CylinderGeometry(0.35, 0.4, 1.4, 16);
      const col = new THREE.Mesh(colGeo, matWhiteAccent);
      col.position.y = -0.2;
      group.add(col);

      // Rotating Head
      const head = new THREE.Group();
      head.position.y = 0.6;

      // Parabolic Satellite Dish Reflector
      const dishGeo = new THREE.SphereGeometry(2.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.6);
      const dish = new THREE.Mesh(dishGeo, matDarkArmored);
      dish.rotation.x = -Math.PI / 2.8; // Aim up at satellite orbit
      dish.position.set(0, 0.8, -0.6);
      head.add(dish);

      // Feed Horn Struts & Center Transceiver
      const feedGeo = new THREE.ConeGeometry(0.2, 0.6, 8);
      const feed = new THREE.Mesh(feedGeo, matEmissiveWhite);
      feed.rotation.x = Math.PI / 2.8;
      feed.position.set(0, 1.4, 0.6);
      head.add(feed);

      group.add(head);
      group.userData.rotor = head;
    }

    this.scene.add(group);
  },
};

window.DigitalTwin3D = DigitalTwin3D;
