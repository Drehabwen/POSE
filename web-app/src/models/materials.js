var ModelMaterials = {
    skin: function() {
        return new THREE.MeshPhysicalMaterial({ 
            color: 0x4a9eff,
            metalness: 0.1,
            roughness: 0.5,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            clearcoat: 0.3,
            clearcoatRoughness: 0.4
        });
    },

    joint: function() {
        return new THREE.MeshPhysicalMaterial({ 
            color: 0x3b82f6,
            metalness: 0.3,
            roughness: 0.3,
            transparent: true,
            opacity: 0.9,
            emissive: 0x1e40af,
            emissiveIntensity: 0.2
        });
    },

    bone: function() {
        return new THREE.MeshPhongMaterial({
            color: 0x60a5fa,
            transparent: true,
            opacity: 0.4,
            wireframe: true
        });
    },

    warning: function() {
        return new THREE.MeshPhysicalMaterial({
            color: 0xf59e0b,
            metalness: 0.2,
            roughness: 0.4,
            transparent: true,
            opacity: 0.8,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.3
        });
    },

    danger: function() {
        return new THREE.MeshPhysicalMaterial({
            color: 0xef4444,
            metalness: 0.2,
            roughness: 0.4,
            transparent: true,
            opacity: 0.8,
            emissive: 0xef4444,
            emissiveIntensity: 0.4
        });
    },

    normal: function() {
        return new THREE.MeshPhysicalMaterial({
            color: 0x10b981,
            metalness: 0.2,
            roughness: 0.4,
            transparent: true,
            opacity: 0.7,
            emissive: 0x10b981,
            emissiveIntensity: 0.2
        });
    }
};

window.ModelMaterials = ModelMaterials;
