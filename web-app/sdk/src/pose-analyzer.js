const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      height: 100%;
      --primary: #6366f1;
      --primary-light: #818cf8;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
      --bg-dark: #030712;
      --bg-card: rgba(17, 24, 39, 0.9);
      --text: #f9fafb;
      --text-secondary: #9ca3af;
      --border: rgba(255, 255, 255, 0.1);
    }

    :host([theme="light"]) {
      --bg-dark: #f9fafb;
      --bg-card: rgba(255, 255, 255, 0.9);
      --text: #111827;
      --text-secondary: #6b7280;
      --border: rgba(0, 0, 0, 0.1);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    .analyzer-container {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: 20px;
      height: 100%;
      background: var(--bg-dark);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .video-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .video-container {
      position: relative;
      width: 100%;
      aspect-ratio: 16/9;
      background: #000;
      border-radius: 12px;
      overflow: hidden;
    }

    .video-container video,
    .video-container canvas {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .controls {
      display: flex;
      gap: 12px;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s;
    }

    .btn-primary {
      background: var(--primary);
      color: white;
    }

    .btn-primary:hover {
      background: var(--primary-light);
    }

    .btn-secondary {
      background: var(--bg-card);
      color: var(--text);
      border: 1px solid var(--border);
    }

    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .card {
      background: var(--bg-card);
      border-radius: 12px;
      padding: 16px;
      border: 1px solid var(--border);
    }

    .card-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 12px;
    }

    .countdown-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.8);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .countdown-overlay.active {
      display: flex;
    }

    .countdown-content {
      text-align: center;
    }

    .countdown-number {
      font-size: 120px;
      font-weight: 700;
      color: var(--primary);
      animation: pulse 1s infinite;
    }

    .countdown-text {
      font-size: 24px;
      color: var(--text-secondary);
      margin-top: 20px;
    }

    .loading {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: var(--text-secondary);
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }
  </style>

  <div class="analyzer-container">
    <div class="video-section">
      <div class="video-container">
        <video id="video" autoplay playsinline></video>
        <canvas id="skeleton-canvas"></canvas>
        <div class="loading" id="loading">Loading...</div>
      </div>
      <div class="controls">
        <button class="btn btn-primary" id="analyzeBtn">分析报告</button>
        <button class="btn btn-secondary" id="toggleSkeleton">切换骨骼</button>
      </div>
    </div>
    <div class="sidebar">
      <div class="card" id="dashboard"></div>
      <div class="card" id="history"></div>
    </div>
  </div>

  <div class="countdown-overlay" id="countdown">
    <div class="countdown-content">
      <div class="countdown-number" id="countdown-number">5</div>
      <div class="countdown-text">准备拍摄</div>
    </div>
  </div>
`;

export class PoseAnalyzer extends HTMLElement {
  static get observedAttributes() {
    return ['api-url', 'theme', 'show-3d-model', 'show-history'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    
    this._config = {
      apiUrl: 'http://localhost:8088',
      theme: 'dark',
      show3DModel: false,
      showHistory: true
    };
    
    this._pose = null;
    this._camera = null;
    this._currentKeypoints = [];
    this._showSkeleton = true;
    this._currentPage = 1;
  }

  connectedCallback() {
    this._loadConfig();
    this._initElements();
    this._initPose();
    this._bindEvents();
  }

  disconnectedCallback() {
    if (this._pose) {
      this._pose.close();
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    
    switch(name) {
      case 'api-url':
        this._config.apiUrl = newValue;
        break;
      case 'theme':
        this._config.theme = newValue;
        if (newValue === 'light') {
          this.setAttribute('theme', 'light');
        }
        break;
      case 'show-3d-model':
        this._config.show3DModel = newValue === 'true';
        break;
      case 'show-history':
        this._config.showHistory = newValue === 'true';
        break;
    }
  }

  _loadConfig() {
    this._config.apiUrl = this.getAttribute('api-url') || 'http://localhost:8088';
    this._config.theme = this.getAttribute('theme') || 'dark';
    this._config.show3DModel = this.getAttribute('show-3d-model') === 'true';
    this._config.showHistory = this.getAttribute('show-history') !== 'false';
  }

  _initElements() {
    this._video = this.shadowRoot.getElementById('video');
    this._canvas = this.shadowRoot.getElementById('skeleton-canvas');
    this._loading = this.shadowRoot.getElementById('loading');
    this._analyzeBtn = this.shadowRoot.getElementById('analyzeBtn');
    this._toggleSkeletonBtn = this.shadowRoot.getElementById('toggleSkeleton');
    this._countdown = this.shadowRoot.getElementById('countdown');
    this._countdownNumber = this.shadowRoot.getElementById('countdown-number');
    this._dashboard = this.shadowRoot.getElementById('dashboard');
    this._history = this.shadowRoot.getElementById('history');
    
    this._canvasCtx = this._canvas.getContext('2d');
  }

  async _initPose() {
    this._loading.textContent = 'Loading MediaPipe...';
    
    if (typeof window.Pose === 'undefined') {
      await this._loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js');
      await this._loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');
    }
    
    this._pose = new window.Pose({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
    });
    
    this._pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });
    
    this._pose.onResults((results) => this._onPoseResults(results));
    
    this._loading.textContent = 'Starting camera...';
    await this._startCamera();
    
    this._loading.style.display = 'none';
  }

  _loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async _startCamera() {
    this._camera = new window.Camera(this._video, {
      onFrame: async () => {
        await this._pose.send({ image: this._video });
      },
      width: 1280,
      height: 720
    });
    
    await this._camera.start();
  }

  _onPoseResults(results) {
    if (!results.poseLandmarks) return;
    
    const width = this._video.videoWidth || 1280;
    const height = this._video.videoHeight || 720;
    
    this._canvas.width = width;
    this._canvas.height = height;
    
    if (this._showSkeleton) {
      this._drawSkeleton(results.poseLandmarks, width, height);
    }
    
    this._currentKeypoints = this._convertLandmarks(results.poseLandmarks);
    
    const angles = this._calculateAngles(this._currentKeypoints);
    this._updateDashboard({ angles, score: 0 });
  }

  _convertLandmarks(landmarks) {
    const keypointNames = [
      'nose', 'left_eye_inner', 'left_eye', 'left_eye_outer',
      'right_eye_inner', 'right_eye', 'right_eye_outer',
      'left_ear', 'right_ear',
      'mouth_left', 'mouth_right',
      'left_shoulder', 'right_shoulder',
      'left_elbow', 'right_elbow',
      'left_wrist', 'right_wrist',
      'left_pinky', 'right_pinky',
      'left_index', 'right_index',
      'left_thumb', 'right_thumb',
      'left_hip', 'right_hip',
      'left_knee', 'right_knee',
      'left_ankle', 'right_ankle',
      'left_heel', 'right_heel',
      'left_foot_index', 'right_foot_index'
    ];
    
    return landmarks.map((lm, i) => ({
      name: keypointNames[i] || `landmark_${i}`,
      x: lm.x,
      y: lm.y,
      z: lm.z,
      confidence: lm.visibility || 1
    }));
  }

  _calculateAngles(keypoints) {
    const getPoint = (name) => keypoints.find(k => k.name === name);
    
    const getAngle = (p1, p2, p3) => {
      const a = getPoint(p1);
      const b = getPoint(p2);
      const c = getPoint(p3);
      
      if (!a || !b || !c) return 0;
      
      const angle = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
      let deg = Math.abs(angle * 180 / Math.PI);
      if (deg > 180) deg = 360 - deg;
      return Math.round(deg);
    };
    
    const getRelativeAngle = (p1, p2, p3) => {
      const a = getPoint(p1);
      const b = getPoint(p2);
      const c = getPoint(p3);
      
      if (!a || !b || !c) return 0;
      
      const vec1 = { x: a.x - b.x, y: a.y - b.y };
      const vec2 = { x: c.x - b.x, y: c.y - b.y };
      
      const dot = vec1.x * vec2.x + vec1.y * vec2.y;
      const mag1 = Math.sqrt(vec1.x * vec1.x + vec1.y * vec1.y);
      const mag2 = Math.sqrt(vec2.x * vec2.x + vec2.y * vec2.y);
      
      if (mag1 === 0 || mag2 === 0) return 0;
      
      const cosAngle = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
      return Math.round(Math.acos(cosAngle) * 180 / Math.PI);
    };
    
    const getMidpoint = (p1, p2) => {
      const a = getPoint(p1);
      const b = getPoint(p2);
      if (!a || !b) return null;
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    };
    
    const leftShoulder = getPoint('left_shoulder');
    const rightShoulder = getPoint('right_shoulder');
    const leftHip = getPoint('left_hip');
    const rightHip = getPoint('right_hip');
    
    return {
      neck_angle: getRelativeAngle('left_shoulder', 'nose', 'right_shoulder'),
      neck_tilt: leftShoulder && rightShoulder ? Math.round((leftShoulder.y - rightShoulder.y) * 100) : 0,
      shoulder_level_angle: leftShoulder && rightShoulder ? Math.abs(leftShoulder.y - rightShoulder.y) * 100 : 0,
      left_shoulder_angle: getRelativeAngle('left_elbow', 'left_shoulder', 'left_hip'),
      right_shoulder_angle: getRelativeAngle('right_elbow', 'right_shoulder', 'right_hip'),
      left_elbow_angle: getRelativeAngle('left_shoulder', 'left_elbow', 'left_wrist'),
      right_elbow_angle: getRelativeAngle('right_shoulder', 'right_elbow', 'right_wrist'),
      left_hip_angle: getRelativeAngle('left_shoulder', 'left_hip', 'left_knee'),
      right_hip_angle: getRelativeAngle('right_shoulder', 'right_hip', 'right_knee'),
      left_knee_angle: getRelativeAngle('left_hip', 'left_knee', 'left_ankle'),
      right_knee_angle: getRelativeAngle('right_hip', 'right_knee', 'right_ankle'),
      left_ankle_angle: getRelativeAngle('left_knee', 'left_ankle', 'left_foot_index'),
      right_ankle_angle: getRelativeAngle('right_knee', 'right_ankle', 'right_foot_index'),
      spine_curvature: 180 - getRelativeAngle('left_shoulder', 'left_hip', 'left_knee'),
      pelvic_tilt: getRelativeAngle('left_shoulder', 'left_hip', 'left_knee') - getRelativeAngle('right_shoulder', 'right_hip', 'right_knee'),
      hip_abduction_left: getRelativeAngle('left_shoulder', 'left_hip', 'left_knee'),
      hip_abduction_right: getRelativeAngle('right_shoulder', 'right_hip', 'right_knee'),
      torso_lean: getMidpoint('left_shoulder', 'right_shoulder') && getMidpoint('left_hip', 'right_hip') 
        ? Math.round((getMidpoint('left_shoulder', 'right_shoulder').y - getMidpoint('left_hip', 'right_hip').y) * 100)
        : 0
    };
  }

  _drawSkeleton(landmarks, width, height) {
    this._canvasCtx.clearRect(0, 0, width, height);
    
    const connections = [
      [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
      [11, 23], [12, 24], [23, 24],
      [23, 25], [25, 27], [24, 26], [26, 28]
    ];
    
    this._canvasCtx.strokeStyle = '#6366f1';
    this._canvasCtx.lineWidth = 3;
    
    connections.forEach(([i, j]) => {
      const p1 = landmarks[i];
      const p2 = landmarks[j];
      
      if (p1.visibility > 0.5 && p2.visibility > 0.5) {
        this._canvasCtx.beginPath();
        this._canvasCtx.moveTo(p1.x * width, p1.y * height);
        this._canvasCtx.lineTo(p2.x * width, p2.y * height);
        this._canvasCtx.stroke();
      }
    });
    
    landmarks.forEach((lm) => {
      if (lm.visibility > 0.5) {
        this._canvasCtx.fillStyle = '#6366f1';
        this._canvasCtx.beginPath();
        this._canvasCtx.arc(lm.x * width, lm.y * height, 6, 0, 2 * Math.PI);
        this._canvasCtx.fill();
      }
    });
  }

  _bindEvents() {
    this._analyzeBtn.addEventListener('click', () => this._startCountdown());
    this._toggleSkeletonBtn.addEventListener('click', () => this._toggleSkeleton());
  }

  _toggleSkeleton() {
    this._showSkeleton = !this._showSkeleton;
    this._toggleSkeletonBtn.textContent = this._showSkeleton ? '隐藏骨骼' : '显示骨骼';
  }

  _startCountdown() {
    if (this._currentKeypoints.length === 0) return;
    
    let count = 5;
    this._countdown.classList.add('active');
    this._countdownNumber.textContent = count;
    
    const interval = setInterval(() => {
      count--;
      this._countdownNumber.textContent = count;
      
      if (count <= 0) {
        clearInterval(interval);
        this._countdown.classList.remove('active');
        this._performAnalysis();
      }
    }, 1000);
  }

  async _performAnalysis() {
    try {
      const response = await fetch(`${this._config.apiUrl}/api/v1/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keypoints: this._currentKeypoints,
          image_width: 1280,
          image_height: 720
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        this._updateDashboard(result);
        this._dispatchEvent('pose-analyzed', result);
        this._loadHistory();
      }
    } catch (err) {
      console.error('Analysis failed:', err);
    }
  }

  _updateDashboard(data) {
    const angles = data.angles || {};
    const score = data.score || 0;
    
    const formatAngle = (value, suffix = '°') => {
      const num = Math.round(value || 0);
      return `${num}${suffix}`;
    };
    
    const html = `
      <div class="card-title">实时关节角度</div>
      <div style="display: grid; gap: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 8px; border-bottom: 1px solid var(--border);">
          <span style="color: var(--text-secondary);">综合评分</span>
          <span style="font-size: 24px; font-weight: 700; color: ${score >= 7 ? 'var(--success)' : score >= 4 ? 'var(--warning)' : 'var(--danger)'}">${score}/10</span>
        </div>
        
        <div style="margin-top: 8px;">
          <div style="color: var(--text-secondary); font-size: 12px; margin-bottom: 8px;">头部/颈部</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">颈部角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.neck_angle)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">颈部倾斜</span>
              <span style="font-weight: 600;">${formatAngle(angles.neck_tilt, '%')}</span>
            </div>
          </div>
        </div>
        
        <div>
          <div style="color: var(--text-secondary); font-size: 12px; margin-bottom: 8px;">肩部</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">左肩角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.left_shoulder_angle)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">右肩角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.right_shoulder_angle)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">肩部平衡</span>
              <span style="font-weight: 600; color: ${(angles.shoulder_level_angle || 0) < 3 ? 'var(--success)' : 'var(--warning)'}">${formatAngle(angles.shoulder_level_angle, '%')}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">躯干倾斜</span>
              <span style="font-weight: 600;">${formatAngle(angles.torso_lean, '%')}</span>
            </div>
          </div>
        </div>
        
        <div>
          <div style="color: var(--text-secondary); font-size: 12px; margin-bottom: 8px;">手臂</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">左肘角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.left_elbow_angle)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">右肘角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.right_elbow_angle)}</span>
            </div>
          </div>
        </div>
        
        <div>
          <div style="color: var(--text-secondary); font-size: 12px; margin-bottom: 8px;">髋部/脊柱</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">左髋角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.left_hip_angle)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">右髋角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.right_hip_angle)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">骨盆倾斜</span>
              <span style="font-weight: 600; color: ${Math.abs(angles.pelvic_tilt || 0) < 5 ? 'var(--success)' : 'var(--warning)'}">${formatAngle(angles.pelvic_tilt)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">脊柱曲度</span>
              <span style="font-weight: 600;">${formatAngle(angles.spine_curvature)}</span>
            </div>
          </div>
        </div>
        
        <div>
          <div style="color: var(--text-secondary); font-size: 12px; margin-bottom: 8px;">腿部</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">左膝角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.left_knee_angle)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">右膝角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.right_knee_angle)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">左踝角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.left_ankle_angle)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px;">
              <span style="color: var(--text-secondary); font-size: 12px;">右踝角度</span>
              <span style="font-weight: 600;">${formatAngle(angles.right_ankle_angle)}</span>
            </div>
          </div>
        </div>
      </div>
    `;
    
    this._dashboard.innerHTML = html;
  }

  async _loadHistory() {
    if (!this._config.showHistory) return;
    
    try {
      const response = await fetch(`${this._config.apiUrl}/api/v1/history?limit=5`);
      const data = await response.json();
      
      const html = `
        <div class="card-title">历史记录</div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${data.items.map(item => `
            <div style="display: flex; justify-content: space-between; padding: 8px; background: rgba(255,255,255,0.05); border-radius: 6px;">
              <span style="color: var(--text-secondary); font-size: 12px;">${new Date(item.timestamp).toLocaleDateString()}</span>
              <span style="font-weight: 600; color: ${item.score >= 7 ? 'var(--success)' : 'var(--warning)'}">${item.score}分</span>
            </div>
          `).join('')}
        </div>
      `;
      
      this._history.innerHTML = html;
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  }

  _dispatchEvent(name, detail) {
    this.dispatchEvent(new CustomEvent(name, {
      bubbles: true,
      composed: true,
      detail
    }));
  }
}

customElements.define('pose-analyzer', PoseAnalyzer);
