var HumanModel3D = (function() {
    function HumanModel3D(containerId) {
        this.container = document.getElementById(containerId);
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.model = null;
        this.bones = {};
        this.bodyParts = {};
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.cameraAngle = { theta: 0, phi: Math.PI / 2 };
        this.CAMERA_RADIUS = 4;
        this.animationId = null;
        this.modelLoaded = false;
    }

    HumanModel3D.prototype.init = function() {
        var width = this.container.clientWidth || 420;
        var height = this.container.clientHeight || 300;

        this.scene = new THREE.Scene();
        this.scene.background = null;

        this.camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
        this.updateCameraPosition();

        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        this.container.appendChild(this.renderer.domElement);

        this.setupLights();
        this.createHumanModel();
        this.setupEventListeners();
        this.animate();

        return this;
    };

    HumanModel3D.prototype.setupLights = function() {
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));

        var mainLight = new THREE.DirectionalLight(0xffffff, 1);
        mainLight.position.set(5, 10, 7);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 1024;
        mainLight.shadow.mapSize.height = 1024;
        this.scene.add(mainLight);

        var fillLight = new THREE.DirectionalLight(0x4a9eff, 0.4);
        fillLight.position.set(-5, 5, -5);
        this.scene.add(fillLight);

        var rimLight = new THREE.DirectionalLight(0x8b5cf6, 0.3);
        rimLight.position.set(0, 5, -10);
        this.scene.add(rimLight);

        var bottomLight = new THREE.DirectionalLight(0xffffff, 0.2);
        bottomLight.position.set(0, -5, 0);
        this.scene.add(bottomLight);
    };

    HumanModel3D.prototype.createHumanModel = function() {
        var skinMaterial = ModelMaterials.skin();
        var jointMaterial = ModelMaterials.joint();
        var boneMaterial = ModelMaterials.bone();

        var result = BodyParts.create(skinMaterial, jointMaterial, boneMaterial);
        this.bodyParts = result.parts;
        this.model = result.group;
        this.scene.add(this.model);
        this.modelLoaded = true;
    };

    HumanModel3D.prototype.setupEventListeners = function() {
        var self = this;
        this.container.addEventListener('mousedown', function(e) { self.onMouseDown(e); });
        this.container.addEventListener('mousemove', function(e) { self.onMouseMove(e); });
        this.container.addEventListener('mouseup', function() { self.onMouseUp(); });
        this.container.addEventListener('mouseleave', function() { self.onMouseUp(); });
        this.container.addEventListener('wheel', function(e) { self.onMouseWheel(e); });
    };

    HumanModel3D.prototype.updateCameraPosition = function() {
        this.camera.position.x = this.CAMERA_RADIUS * Math.sin(this.cameraAngle.phi) * Math.sin(this.cameraAngle.theta);
        this.camera.position.y = this.CAMERA_RADIUS * Math.cos(this.cameraAngle.phi);
        this.camera.position.z = this.CAMERA_RADIUS * Math.sin(this.cameraAngle.phi) * Math.cos(this.cameraAngle.theta);
        this.camera.lookAt(0, 0.3, 0);
    };

    HumanModel3D.prototype.onMouseDown = function(e) {
        this.isDragging = true;
        this.previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    HumanModel3D.prototype.onMouseMove = function(e) {
        if (!this.isDragging) return;
        var deltaX = e.clientX - this.previousMousePosition.x;
        var deltaY = e.clientY - this.previousMousePosition.y;
        this.cameraAngle.theta += deltaX * 0.01;
        this.cameraAngle.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.cameraAngle.phi + deltaY * 0.01));
        this.updateCameraPosition();
        this.previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    HumanModel3D.prototype.onMouseUp = function() { this.isDragging = false; };

    HumanModel3D.prototype.onMouseWheel = function(e) {
        e.preventDefault();
        this.CAMERA_RADIUS = Math.max(2, Math.min(8, this.CAMERA_RADIUS + e.deltaY * 0.01));
        this.updateCameraPosition();
    };

    HumanModel3D.prototype.updateFromLandmarks = function(landmarks) {
        if (!landmarks || landmarks.length < 33 || !this.modelLoaded) return;

        var self = this;
        var scale = 2.5;
        
        var getPos = function(name) {
            var kp = landmarks.find(function(l) { return l.name === name; });
            if (!kp) return null;
            return {
                x: (kp.x - 0.5) * scale,
                y: -(kp.y - 0.5) * scale * 1.3,
                z: (kp.z || 0) * scale * 0.5
            };
        };

        var nose = getPos('nose');
        var leftShoulder = getPos('left_shoulder');
        var rightShoulder = getPos('right_shoulder');
        var leftElbow = getPos('left_elbow');
        var rightElbow = getPos('right_elbow');
        var leftWrist = getPos('left_wrist');
        var rightWrist = getPos('right_wrist');
        var leftHip = getPos('left_hip');
        var rightHip = getPos('right_hip');
        var leftKnee = getPos('left_knee');
        var rightKnee = getPos('right_knee');
        var leftAnkle = getPos('left_ankle');
        var rightAnkle = getPos('right_ankle');

        if (nose && this.bodyParts.head) {
            this.bodyParts.head.position.set(nose.x, nose.y + 0.12, nose.z);
        }

        if (leftShoulder && rightShoulder) {
            var shoulderMid = {
                x: (leftShoulder.x + rightShoulder.x) / 2,
                y: (leftShoulder.y + rightShoulder.y) / 2,
                z: (leftShoulder.z + rightShoulder.z) / 2
            };

            if (nose && this.bodyParts.neck) {
                this.bodyParts.neck.position.set(shoulderMid.x, (nose.y + shoulderMid.y) / 2, shoulderMid.z);
            }
            if (this.bodyParts.upperTorso) {
                this.bodyParts.upperTorso.position.set(shoulderMid.x, shoulderMid.y - 0.15, shoulderMid.z);
            }
            if (this.bodyParts.lowerTorso) {
                this.bodyParts.lowerTorso.position.set(shoulderMid.x, shoulderMid.y - 0.35, shoulderMid.z);
            }
            if (this.bodyParts.leftShoulder) {
                this.bodyParts.leftShoulder.position.set(leftShoulder.x, leftShoulder.y, leftShoulder.z);
            }
            if (this.bodyParts.rightShoulder) {
                this.bodyParts.rightShoulder.position.set(rightShoulder.x, rightShoulder.y, rightShoulder.z);
            }
        }

        if (leftHip && rightHip) {
            var hipMid = {
                x: (leftHip.x + rightHip.x) / 2,
                y: (leftHip.y + rightHip.y) / 2,
                z: (leftHip.z + rightHip.z) / 2
            };
            if (this.bodyParts.abdomen) {
                this.bodyParts.abdomen.position.set(hipMid.x, hipMid.y + 0.15, hipMid.z);
            }
            if (this.bodyParts.pelvis) {
                this.bodyParts.pelvis.position.set(hipMid.x, hipMid.y, hipMid.z);
            }
            if (this.bodyParts.leftHip) {
                this.bodyParts.leftHip.position.set(leftHip.x, leftHip.y, leftHip.z);
            }
            if (this.bodyParts.rightHip) {
                this.bodyParts.rightHip.position.set(rightHip.x, rightHip.y, rightHip.z);
            }
        }

        this.updateLimb(this.bodyParts.leftUpperArm, this.bodyParts.leftElbow, leftShoulder, leftElbow);
        this.updateLimb(this.bodyParts.rightUpperArm, this.bodyParts.rightElbow, rightShoulder, rightElbow);
        this.updateLimb(this.bodyParts.leftLowerArm, this.bodyParts.leftWrist, leftElbow, leftWrist);
        this.updateLimb(this.bodyParts.rightLowerArm, this.bodyParts.rightWrist, rightElbow, rightWrist);
        this.updateLimb(this.bodyParts.leftUpperLeg, this.bodyParts.leftKnee, leftHip, leftKnee);
        this.updateLimb(this.bodyParts.rightUpperLeg, this.bodyParts.rightKnee, rightHip, rightKnee);
        this.updateLimb(this.bodyParts.leftLowerLeg, this.bodyParts.leftAnkle, leftKnee, leftAnkle);
        this.updateLimb(this.bodyParts.rightLowerLeg, this.bodyParts.rightAnkle, rightKnee, rightAnkle);

        if (leftWrist && this.bodyParts.leftHand) {
            this.bodyParts.leftHand.position.set(leftWrist.x, leftWrist.y - 0.06, leftWrist.z);
        }
        if (rightWrist && this.bodyParts.rightHand) {
            this.bodyParts.rightHand.position.set(rightWrist.x, rightWrist.y - 0.06, rightWrist.z);
        }
        if (leftAnkle && this.bodyParts.leftFoot) {
            this.bodyParts.leftFoot.position.set(leftAnkle.x, leftAnkle.y - 0.05, leftAnkle.z + 0.04);
        }
        if (rightAnkle && this.bodyParts.rightFoot) {
            this.bodyParts.rightFoot.position.set(rightAnkle.x, rightAnkle.y - 0.05, rightAnkle.z + 0.04);
        }
    };

    HumanModel3D.prototype.updateLimb = function(limbPart, jointPart, startPoint, endPoint) {
        if (!startPoint || !endPoint) return;

        var midX = (startPoint.x + endPoint.x) / 2;
        var midY = (startPoint.y + endPoint.y) / 2;
        var midZ = (startPoint.z + endPoint.z) / 2;

        if (limbPart) {
            limbPart.position.set(midX, midY, midZ);
            var dx = endPoint.x - startPoint.x;
            var dy = endPoint.y - startPoint.y;
            var length = Math.sqrt(dx * dx + dy * dy);
            limbPart.scale.y = Math.max(0.5, length * 4);
            limbPart.rotation.z = Math.atan2(dx, -dy);
        }

        if (jointPart) {
            jointPart.position.set(endPoint.x, endPoint.y, endPoint.z);
        }
    };

    HumanModel3D.prototype.highlightProblemAreas = function(issues) {
        var self = this;
        Object.values(this.bodyParts).forEach(function(part) {
            if (part && part.material && part.material.opacity < 0.9) {
                part.material.color.setHex(0x4a9eff);
                part.material.emissive = new THREE.Color(0x1e40af);
                part.material.emissiveIntensity = 0.1;
            }
        });

        issues.forEach(function(issue) {
            var partName = self.getPartNameForIssue(issue.type);
            if (partName && self.bodyParts[partName]) {
                var part = self.bodyParts[partName];
                if (part && part.material) {
                    if (issue.severity === 'high') {
                        part.material.color.setHex(0xef4444);
                        part.material.emissive = new THREE.Color(0xef4444);
                        part.material.emissiveIntensity = 0.4;
                    } else if (issue.severity === 'medium') {
                        part.material.color.setHex(0xf59e0b);
                        part.material.emissive = new THREE.Color(0xf59e0b);
                        part.material.emissiveIntensity = 0.3;
                    }
                }
            }
        });
    };

    HumanModel3D.prototype.getPartNameForIssue = function(issueType) {
        var mapping = {
            'head_forward': 'head',
            'shoulder_uneven': 'upperTorso',
            'spine_curve': 'upperTorso',
            'pelvic_tilt': 'pelvis',
            'knee_valgus': 'leftKnee',
            'knee_varus': 'leftKnee'
        };
        return mapping[issueType] || null;
    };

    HumanModel3D.prototype.setView = function(view) {
        var self = this;
        var targetTheta, targetPhi;

        switch(view) {
            case 'front': targetTheta = 0; targetPhi = Math.PI / 2; break;
            case 'side': targetTheta = Math.PI / 2; targetPhi = Math.PI / 2; break;
            case 'back': targetTheta = Math.PI; targetPhi = Math.PI / 2; break;
            default: targetTheta = 0; targetPhi = Math.PI / 2;
        }

        var startTheta = this.cameraAngle.theta;
        var startPhi = this.cameraAngle.phi;
        var duration = 500;
        var startTime = Date.now();

        function animateCamera() {
            var elapsed = Date.now() - startTime;
            var progress = Math.min(elapsed / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);

            self.cameraAngle.theta = startTheta + (targetTheta - startTheta) * eased;
            self.cameraAngle.phi = startPhi + (targetPhi - startPhi) * eased;
            self.updateCameraPosition();

            if (progress < 1) {
                requestAnimationFrame(animateCamera);
            }
        }
        animateCamera();
    };

    HumanModel3D.prototype.resetView = function() {
        this.setView('front');
        this.CAMERA_RADIUS = 4;
        this.updateCameraPosition();
    };

    HumanModel3D.prototype.resize = function() {
        var width = this.container.clientWidth || 420;
        var height = this.container.clientHeight || 300;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    };

    HumanModel3D.prototype.animate = function() {
        var self = this;
        this.animationId = requestAnimationFrame(function() { self.animate(); });
        this.renderer.render(this.scene, this.camera);
    };

    HumanModel3D.prototype.dispose = function() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.renderer) {
            this.renderer.dispose();
        }
    };

    return HumanModel3D;
})();

window.HumanModel3D = HumanModel3D;
