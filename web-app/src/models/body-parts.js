var BodyParts = {
    create: function(skinMaterial, jointMaterial, boneMaterial) {
        var parts = {};
        var group = new THREE.Group();

        parts.head = this.createHead(skinMaterial, boneMaterial);
        group.add(parts.head);

        parts.neck = this.createNeck(skinMaterial);
        group.add(parts.neck);

        parts.upperTorso = this.createUpperTorso(skinMaterial, boneMaterial);
        group.add(parts.upperTorso);

        parts.lowerTorso = this.createLowerTorso(skinMaterial);
        group.add(parts.lowerTorso);

        parts.abdomen = this.createAbdomen(skinMaterial);
        group.add(parts.abdomen);

        parts.pelvis = this.createPelvis(skinMaterial);
        group.add(parts.pelvis);

        var shoulders = this.createShoulders(jointMaterial);
        parts.leftShoulder = shoulders.left;
        parts.rightShoulder = shoulders.right;
        group.add(parts.leftShoulder);
        group.add(parts.rightShoulder);

        var upperArms = this.createUpperArms(skinMaterial);
        parts.leftUpperArm = upperArms.left;
        parts.rightUpperArm = upperArms.right;
        group.add(parts.leftUpperArm);
        group.add(parts.rightUpperArm);

        var elbows = this.createElbows(jointMaterial);
        parts.leftElbow = elbows.left;
        parts.rightElbow = elbows.right;
        group.add(parts.leftElbow);
        group.add(parts.rightElbow);

        var lowerArms = this.createLowerArms(skinMaterial);
        parts.leftLowerArm = lowerArms.left;
        parts.rightLowerArm = lowerArms.right;
        group.add(parts.leftLowerArm);
        group.add(parts.rightLowerArm);

        var wrists = this.createWrists(jointMaterial);
        parts.leftWrist = wrists.left;
        parts.rightWrist = wrists.right;
        group.add(parts.leftWrist);
        group.add(parts.rightWrist);

        var hands = this.createHands(skinMaterial);
        parts.leftHand = hands.left;
        parts.rightHand = hands.right;
        group.add(parts.leftHand);
        group.add(parts.rightHand);

        var hips = this.createHips(jointMaterial);
        parts.leftHip = hips.left;
        parts.rightHip = hips.right;
        group.add(parts.leftHip);
        group.add(parts.rightHip);

        var upperLegs = this.createUpperLegs(skinMaterial);
        parts.leftUpperLeg = upperLegs.left;
        parts.rightUpperLeg = upperLegs.right;
        group.add(parts.leftUpperLeg);
        group.add(parts.rightUpperLeg);

        var knees = this.createKnees(jointMaterial);
        parts.leftKnee = knees.left;
        parts.rightKnee = knees.right;
        group.add(parts.leftKnee);
        group.add(parts.rightKnee);

        var lowerLegs = this.createLowerLegs(skinMaterial);
        parts.leftLowerLeg = lowerLegs.left;
        parts.rightLowerLeg = lowerLegs.right;
        group.add(parts.leftLowerLeg);
        group.add(parts.rightLowerLeg);

        var ankles = this.createAnkles(jointMaterial);
        parts.leftAnkle = ankles.left;
        parts.rightAnkle = ankles.right;
        group.add(parts.leftAnkle);
        group.add(parts.rightAnkle);

        var feet = this.createFeet(skinMaterial);
        parts.leftFoot = feet.left;
        parts.rightFoot = feet.right;
        group.add(parts.leftFoot);
        group.add(parts.rightFoot);

        return { parts: parts, group: group };
    },

    createHead: function(skinMaterial, boneMaterial) {
        var head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 32), skinMaterial);
        head.position.set(0, 1.55, 0);
        head.castShadow = true;
        var headBone = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), boneMaterial);
        head.add(headBone);
        return head;
    },

    createNeck: function(skinMaterial) {
        var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 16), skinMaterial);
        neck.position.set(0, 1.38, 0);
        return neck;
    },

    createUpperTorso: function(skinMaterial, boneMaterial) {
        var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.35, 16), skinMaterial);
        torso.position.set(0, 1.15, 0);
        torso.castShadow = true;
        var torsoBone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.3, 8), boneMaterial);
        torso.add(torsoBone);
        return torso;
    },

    createLowerTorso: function(skinMaterial) {
        var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.25, 16), skinMaterial);
        torso.position.set(0, 0.85, 0);
        return torso;
    },

    createAbdomen: function(skinMaterial) {
        var abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.25, 16), skinMaterial);
        abdomen.position.set(0, 0.6, 0);
        return abdomen;
    },

    createPelvis: function(skinMaterial) {
        var pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), skinMaterial);
        pelvis.position.set(0, 0.4, 0);
        pelvis.scale.set(1.2, 0.8, 0.9);
        return pelvis;
    },

    createShoulders: function(jointMaterial) {
        var geom = new THREE.SphereGeometry(0.09, 16, 16);
        return {
            left: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(-0.32, 1.22, 0) }),
            right: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(0.32, 1.22, 0) })
        };
    },

    createUpperArms: function(skinMaterial) {
        var geom = new THREE.CapsuleGeometry(0.055, 0.28, 8, 16);
        return {
            left: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(-0.32, 0.98, 0), castShadow: true }),
            right: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(0.32, 0.98, 0) })
        };
    },

    createElbows: function(jointMaterial) {
        var geom = new THREE.SphereGeometry(0.055, 12, 12);
        return {
            left: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(-0.32, 0.72, 0) }),
            right: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(0.32, 0.72, 0) })
        };
    },

    createLowerArms: function(skinMaterial) {
        var geom = new THREE.CapsuleGeometry(0.045, 0.25, 8, 16);
        return {
            left: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(-0.32, 0.48, 0) }),
            right: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(0.32, 0.48, 0) })
        };
    },

    createWrists: function(jointMaterial) {
        var geom = new THREE.SphereGeometry(0.04, 12, 12);
        return {
            left: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(-0.32, 0.25, 0) }),
            right: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(0.32, 0.25, 0) })
        };
    },

    createHands: function(skinMaterial) {
        var geom = new THREE.BoxGeometry(0.08, 0.12, 0.04);
        return {
            left: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(-0.32, 0.12, 0) }),
            right: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(0.32, 0.12, 0) })
        };
    },

    createHips: function(jointMaterial) {
        var geom = new THREE.SphereGeometry(0.07, 12, 12);
        return {
            left: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(-0.1, 0.32, 0) }),
            right: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(0.1, 0.32, 0) })
        };
    },

    createUpperLegs: function(skinMaterial) {
        var geom = new THREE.CapsuleGeometry(0.07, 0.4, 8, 16);
        return {
            left: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(-0.1, -0.02, 0), castShadow: true }),
            right: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(0.1, -0.02, 0) })
        };
    },

    createKnees: function(jointMaterial) {
        var geom = new THREE.SphereGeometry(0.055, 12, 12);
        return {
            left: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(-0.1, -0.42, 0) }),
            right: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(0.1, -0.42, 0) })
        };
    },

    createLowerLegs: function(skinMaterial) {
        var geom = new THREE.CapsuleGeometry(0.05, 0.38, 8, 16);
        return {
            left: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(-0.1, -0.82, 0) }),
            right: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(0.1, -0.82, 0) })
        };
    },

    createAnkles: function(jointMaterial) {
        var geom = new THREE.SphereGeometry(0.045, 12, 12);
        return {
            left: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(-0.1, -1.18, 0) }),
            right: Object.assign(new THREE.Mesh(geom, jointMaterial), { position: new THREE.Vector3(0.1, -1.18, 0) })
        };
    },

    createFeet: function(skinMaterial) {
        var geom = new THREE.BoxGeometry(0.09, 0.05, 0.18);
        return {
            left: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(-0.1, -1.25, 0.04) }),
            right: Object.assign(new THREE.Mesh(geom, skinMaterial), { position: new THREE.Vector3(0.1, -1.25, 0.04) })
        };
    }
};

window.BodyParts = BodyParts;
