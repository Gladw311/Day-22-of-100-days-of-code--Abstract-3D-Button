<script type="importmap">
    {
        "imports": {
            "three": "https://unpkg.com/three@0.160.0/build/three.module.js",
            "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"
        }
    }
</script>

<script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
    import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
    import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

    // --- SCENE SETUP ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.toneMapping = THREE.ReinhardToneMapping; // Required for Bloom to look good
    document.body.appendChild(renderer.domElement);

    camera.position.set(0, 3, 6);

    // --- BLOOM POST-PROCESSING ---
    const renderScene = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight), 
        1.5,  // Strength
        0.4,  // Radius
        0.85  // Threshold (only bright things glow)
    );
    
    const composer = new EffectComposer(renderer);
    composer.addPass(renderScene);
    composer.addPass(bloomPass);

    // --- OBJECTS ---
    const mainColor = 0xff0077;

    // 1. The Base
    const baseGeo = new THREE.CylinderGeometry(1.5, 1.6, 0.3, 64);
    const baseMat = new THREE.MeshStandardMaterial({ 
        color: 0x050505, 
        metalness: 1, 
        roughness: 0.2 
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    scene.add(base);

    // 2. The Floating Icon (Play Button)
    const iconGroup = new THREE.Group();
    const iconGeo = new THREE.ConeGeometry(0.6, 1, 3);
    const iconMat = new THREE.MeshBasicMaterial({ color: mainColor });
    const icon = new THREE.Mesh(iconGeo, iconMat);
    icon.rotation.z = -Math.PI / 2;
    iconGroup.add(icon);
    iconGroup.position.y = 0.2;
    scene.add(iconGroup);

    // 3. The Light Beam
    const beamGeo = new THREE.CylinderGeometry(0.5, 1, 2, 32, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({ 
        color: mainColor, 
        transparent: true, 
        opacity: 0, 
        side: THREE.DoubleSide 
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 1;
    scene.add(beam);

    // --- LIGHTING ---
    const ambient = new THREE.AmbientLight(0xffffff, 0.1);
    scene.add(ambient);

    const rectLight = new THREE.PointLight(mainColor, 10, 10);
    rectLight.position.set(0, 2, 0);
    scene.add(rectLight);

    // --- INTERACTION ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hovered = false;

    window.addEventListener('mousemove', (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(base);
        hovered = intersects.length > 0;
    });

    // --- ANIMATION LOOP ---
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        // Hover Transitions
        const targetY = hovered ? 2.0 : 0.2;
        const targetOpacity = hovered ? 0.3 : 0;
        const targetBloom = hovered ? 2.5 : 1.0;

        iconGroup.position.y += (targetY - iconGroup.position.y) * 0.1;
        beamMat.opacity += (targetOpacity - beamMat.opacity) * 0.1;
        bloomPass.strength += (targetBloom - bloomPass.strength) * 0.1;

        // Idle Effects
        iconGroup.rotation.y += 0.02;
        if(hovered) {
            iconGroup.position.y += Math.sin(elapsedTime * 3) * 0.005;
        }

        // Use composer instead of renderer
        composer.render();
    }

    animate();

    // Resize Handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        composer.setSize(window.innerWidth, window.innerHeight);
    });
    </script>
    