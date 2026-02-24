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
            canvas: this.container, 
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this.setupLights();
        this.createDetailedHumanModel();
        this.setupEventListeners();
        this.animate();

        return this;
    };

    HumanModel3D.prototype.setupLights = function() {
        var ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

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

    HumanModel3D.prototype.createDetailedHumanModel = function() {
        var self = this;
        
        var skinMaterial = new THREE.MeshPhysicalMaterial({ 
            color: 0x4a9eff,
            metalness: 0.1,
            roughness: 0.5,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            clearcoat: 0.3,
            clearcoatRoughness: 0.4
        });

        var jointMaterial = new THREE.MeshPhysicalMaterial({ 
            color: 0x3b82f6,
            metalness: 0.3,
            roughness: 0.3,
            transparent: true,
            opacity: 0.9,
            emissive: 0x1e40af,
            emissiveIntensity: 0.2
        });

        var boneMaterial = new THREE.MeshPhongMaterial({
            color: 0x60a5fa,
            transparent: true,
            opacity: 0.4,
            wireframe: true
        });

        var group = new THREE.Group();

        var headGeom = new THREE.SphereGeometry(0.22, 32, 32);
        this.bodyParts.head = new THREE.Mesh(headGeom, skinMaterial);
        this.bodyParts.head.position.set(0, 1.55, 0);
        this.bodyParts.head.castShadow = true;
        group.add(this.bodyParts.head);

        var headBone = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), boneMaterial);
        this.bodyParts.head.add(headBone);

        var neckGeom = new THREE.CylinderGeometry(0.07, 0.09, 0.12, 16);
        this.bodyParts.neck = new THREE.Mesh(neckGeom, skinMaterial);
        this.bodyParts.neck.position.set(0, 1.38, 0);
        group.add(this.bodyParts.neck);

        var upperTorsoGeom = new THREE.CylinderGeometry(0.22, 0.28, 0.35, 16);
        this.bodyParts.upperTorso = new THREE.Mesh(upperTorsoGeom, skinMaterial);
        this.bodyParts.upperTorso.position.set(0, 1.15, 0);
        this.bodyParts.upperTorso.castShadow = true;
        group.add(this.bodyParts.upperTorso);

        var torsoBone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.3, 8), boneMaterial);
        this.bodyParts.upperTorso.add(torsoBone);

        var lowerTorsoGeom = new THREE.CylinderGeometry(0.28, 0.24, 0.25, 16);
        this.bodyParts.lowerTorso = new THREE.Mesh(lowerTorsoGeom, skinMaterial);
        this.bodyParts.lowerTorso.position.set(0, 0.85, 0);
        group.add(this.bodyParts.lowerTorso);

        var abdomenGeom = new THREE.CylinderGeometry(0.18, 0.22, 0.25, 16);
        this.bodyParts.abdomen = new THREE.Mesh(abdomenGeom, skinMaterial);
        this.bodyParts.abdomen.position.set(0, 0.6, 0);
        group.add(this.bodyParts.abdomen);

        var pelvisGeom = new THREE.SphereGeometry(0.18, 16, 16);
        this.bodyParts.pelvis = new THREE.Mesh(pelvisGeom, skinMaterial);
        this.bodyParts.pelvis.position.set(0, 0.4, 0);
        this.bodyParts.pelvis.scale.set(1.2, 0.8, 0.9);
        group.add(this.bodyParts.pelvis);

        var shoulderGeom = new THREE.SphereGeometry(0.09, 16, 16);
        this.bodyParts.leftShoulder = new THREE.Mesh(shoulderGeom, jointMaterial);
        this.bodyParts.leftShoulder.position.set(-0.32, 1.22, 0);
        group.add(this.bodyParts.leftShoulder);

        this.bodyParts.rightShoulder = new THREE.Mesh(shoulderGeom, jointMaterial);
        this.bodyParts.rightShoulder.position.set(0.32, 1.22, 0);
        group.add(this.bodyParts.rightShoulder);

        var upperArmGeom = new THREE.CapsuleGeometry(0.055, 0.28, 8, 16);
        this.bodyParts.leftUpperArm = new THREE.Mesh(upperArmGeom, skinMaterial);
        this.bodyParts.leftUpperArm.position.set(-0.32, 0.98, 0);
        this.bodyParts.leftUpperArm.castShadow = true;
        group.add(this.bodyParts.leftUpperArm);

        this.bodyParts.rightUpperArm = new THREE.Mesh(upperArmGeom, skinMaterial);
        this.bodyParts.rightUpperArm.position.set(0.32, 0.98, 0);
        group.add(this.bodyParts.rightUpperArm);

        var elbowGeom = new THREE.SphereGeometry(0.055, 12, 12);
        this.bodyParts.leftElbow = new THREE.Mesh(elbowGeom, jointMaterial);
        this.bodyParts.leftElbow.position.set(-0.32, 0.72, 0);
        group.add(this.bodyParts.leftElbow);

        this.bodyParts.rightElbow = new THREE.Mesh(elbowGeom, jointMaterial);
        this.bodyParts.rightElbow.position.set(0.32, 0.72, 0);
        group.add(this.bodyParts.rightElbow);

        var lowerArmGeom = new THREE.CapsuleGeometry(0.045, 0.25, 8, 16);
        this.bodyParts.leftLowerArm = new THREE.Mesh(lowerArmGeom, skinMaterial);
        this.bodyParts.leftLowerArm.position.set(-0.32, 0.48, 0);
        group.add(this.bodyParts.leftLowerArm);

        this.bodyParts.rightLowerArm = new THREE.Mesh(lowerArmGeom, skinMaterial);
        this.bodyParts.rightLowerArm.position.set(0.32, 0.48, 0);
        group.add(this.bodyParts.rightLowerArm);

        var wristGeom = new THREE.SphereGeometry(0.04, 12, 12);
        this.bodyParts.leftWrist = new THREE.Mesh(wristGeom, jointMaterial);
        this.bodyParts.leftWrist.position.set(-0.32, 0.25, 0);
        group.add(this.bodyParts.leftWrist);

        this.bodyParts.rightWrist = new THREE.Mesh(wristGeom, jointMaterial);
        this.bodyParts.rightWrist.position.set(0.32, 0.25, 0);
        group.add(this.bodyParts.rightWrist);

        var handGeom = new THREE.BoxGeometry(0.08, 0.12, 0.04);
        this.bodyParts.leftHand = new THREE.Mesh(handGeom, skinMaterial);
        this.bodyParts.leftHand.position.set(-0.32, 0.12, 0);
        group.add(this.bodyParts.leftHand);

        this.bodyParts.rightHand = new THREE.Mesh(handGeom, skinMaterial);
        this.bodyParts.rightHand.position.set(0.32, 0.12, 0);
        group.add(this.bodyParts.rightHand);

        var hipGeom = new THREE.SphereGeometry(0.07, 12, 12);
        this.bodyParts.leftHip = new THREE.Mesh(hipGeom, jointMaterial);
        this.bodyParts.leftHip.position.set(-0.1, 0.32, 0);
        group.add(this.bodyParts.leftHip);

        this.bodyParts.rightHip = new THREE.Mesh(hipGeom, jointMaterial);
        this.bodyParts.rightHip.position.set(0.1, 0.32, 0);
        group.add(this.bodyParts.rightHip);

        var upperLegGeom = new THREE.CapsuleGeometry(0.07, 0.4, 8, 16);
        this.bodyParts.leftUpperLeg = new THREE.Mesh(upperLegGeom, skinMaterial);
        this.bodyParts.leftUpperLeg.position.set(-0.1, -0.02, 0);
        this.bodyParts.leftUpperLeg.castShadow = true;
        group.add(this.bodyParts.leftUpperLeg);

        this.bodyParts.rightUpperLeg = new THREE.Mesh(upperLegGeom, skinMaterial);
        this.bodyParts.rightUpperLeg.position.set(0.1, -0.02, 0);
        group.add(this.bodyParts.rightUpperLeg);

        var kneeGeom = new THREE.SphereGeometry(0.055, 12, 12);
        this.bodyParts.leftKnee = new THREE.Mesh(kneeGeom, jointMaterial);
        this.bodyParts.leftKnee.position.set(-0.1, -0.42, 0);
        group.add(this.bodyParts.leftKnee);

        this.bodyParts.rightKnee = new THREE.Mesh(kneeGeom, jointMaterial);
        this.bodyParts.rightKnee.position.set(0.1, -0.42, 0);
        group.add(this.bodyParts.rightKnee);

        var lowerLegGeom = new THREE.CapsuleGeometry(0.05, 0.38, 8, 16);
        this.bodyParts.leftLowerLeg = new THREE.Mesh(lowerLegGeom, skinMaterial);
        this.bodyParts.leftLowerLeg.position.set(-0.1, -0.82, 0);
        group.add(this.bodyParts.leftLowerLeg);

        this.bodyParts.rightLowerLeg = new THREE.Mesh(lowerLegGeom, skinMaterial);
        this.bodyParts.rightLowerLeg.position.set(0.1, -0.82, 0);
        group.add(this.bodyParts.rightLowerLeg);

        var ankleGeom = new THREE.SphereGeometry(0.045, 12, 12);
        this.bodyParts.leftAnkle = new THREE.Mesh(ankleGeom, jointMaterial);
        this.bodyParts.leftAnkle.position.set(-0.1, -1.18, 0);
        group.add(this.bodyParts.leftAnkle);

        this.bodyParts.rightAnkle = new THREE.Mesh(ankleGeom, jointMaterial);
        this.bodyParts.rightAnkle.position.set(0.1, -1.18, 0);
        group.add(this.bodyParts.rightAnkle);

        var footGeom = new THREE.BoxGeometry(0.09, 0.05, 0.18);
        this.bodyParts.leftFoot = new THREE.Mesh(footGeom, skinMaterial);
        this.bodyParts.leftFoot.position.set(-0.1, -1.25, 0.04);
        group.add(this.bodyParts.leftFoot);

        this.bodyParts.rightFoot = new THREE.Mesh(footGeom, skinMaterial);
        this.bodyParts.rightFoot.position.set(0.1, -1.25, 0.04);
        group.add(this.bodyParts.rightFoot);

        this.model = group;
        this.scene.add(group);
        this.modelLoaded = true;
    };

    HumanModel3D.prototype.loadGLTFModel = function(url) {
        var self = this;
        
        if (typeof THREE.GLTFLoader === 'undefined') {
            console.error('GLTFLoader not loaded');
            return;
        }

        var loader = new THREE.GLTFLoader();
        
        loader.load(url, function(gltf) {
            if (self.model) {
                self.scene.remove(self.model);
            }
            
            self.model = gltf.scene;
            self.model.scale.set(1, 1, 1);
            self.model.position.set(0, 0, 0);
            
            self.model.traverse(function(child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    if (child.material) {
                        child.material.transparent = true;
                        child.material.opacity = 0.8;
                    }
                }
                if (child.isBone) {
                    self.bones[child.name] = child;
                }
            });
            
            self.scene.add(self.model);
            self.modelLoaded = true;
            
            if (gltf.animations && gltf.animations.length > 0) {
                self.mixer = new THREE.AnimationMixer(self.model);
                self.animations = gltf.animations;
            }
            
            console.log('GLTF model loaded:', url);
        }, function(xhr) {
            console.log('Loading: ' + (xhr.loaded / xhr.total * 100) + '%');
        }, function(error) {
            console.error('Error loading model:', error);
        });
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

    HumanModel3D.prototype.onMouseUp = function() {
        this.isDragging = false;
    };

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
        var normalColor = 0x4a9eff;
        var warningColor = 0xf59e0b;
        var dangerColor = 0xef4444;

        var self = this;
        Object.values(this.bodyParts).forEach(function(part) {
            if (part && part.material && part.material.opacity < 0.9) {
                part.material.color.setHex(normalColor);
                part.material.emissive = new THREE.Color(0x1e40af);
                part.material.emissiveIntensity = 0.1;
            }
        });

        issues.forEach(function(issue) {
            var color = issue.severity === 'high' ? dangerColor : warningColor;
            var emissiveColor = issue.severity === 'high' ? 0x7f1d1d : 0x78350f;
            var partsToHighlight = [];

            if (issue.title.includes('头部') || issue.title.includes('颈部')) {
                partsToHighlight.push('head', 'neck');
            }
            if (issue.title.includes('肩')) {
                partsToHighlight.push('leftShoulder', 'rightShoulder', 'upperTorso');
            }
            if (issue.title.includes('脊柱')) {
                partsToHighlight.push('upperTorso', 'lowerTorso', 'abdomen');
            }
            if (issue.title.includes('骨盆')) {
                partsToHighlight.push('pelvis', 'abdomen');
            }

            partsToHighlight.forEach(function(partName) {
                if (self.bodyParts[partName] && self.bodyParts[partName].material) {
                    self.bodyParts[partName].material.color.setHex(color);
                    self.bodyParts[partName].material.emissive = new THREE.Color(emissiveColor);
                    self.bodyParts[partName].material.emissiveIntensity = 0.4;
                }
            });
        });
    };

    HumanModel3D.prototype.setView = function(view) {
        switch(view) {
            case 'front':
                this.cameraAngle.theta = 0;
                this.cameraAngle.phi = Math.PI / 2;
                break;
            case 'side':
                this.cameraAngle.theta = Math.PI / 2;
                this.cameraAngle.phi = Math.PI / 2;
                break;
            case 'back':
                this.cameraAngle.theta = Math.PI;
                this.cameraAngle.phi = Math.PI / 2;
                break;
        }
        this.updateCameraPosition();
    };

    HumanModel3D.prototype.resetView = function() {
        this.cameraAngle.theta = 0;
        this.cameraAngle.phi = Math.PI / 2;
        this.CAMERA_RADIUS = 4;
        this.updateCameraPosition();
    };

    HumanModel3D.prototype.animate = function() {
        var self = this;
        function loop() {
            self.animationId = requestAnimationFrame(loop);
            
            if (self.mixer) {
                self.mixer.update(0.016);
            }
            
            self.renderer.render(self.scene, self.camera);
        }
        loop();
    };

    HumanModel3D.prototype.resize = function() {
        var width = this.container.clientWidth || 420;
        var height = this.container.clientHeight || 300;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    };

    HumanModel3D.prototype.destroy = function() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    };

    return HumanModel3D;
})();

window.HumanModel3D = HumanModel3D;
