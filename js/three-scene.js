/* ============================================
   HireNex — Three.js 3D Scenes
   Hero Network Nodes + Rotating Globe
   ============================================ */

(function () {
    'use strict';

    // ========== HERO 3D NETWORK SCENE ==========
    function initHeroScene() {
        const canvas = document.getElementById('heroCanvas');
        if (!canvas) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 30;

        const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Mouse tracking for parallax
        const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

        // Nodes
        const nodeCount = 80;
        const nodeGeometry = new THREE.SphereGeometry(0.12, 8, 8);

        const nodes = [];
        const nodeGroup = new THREE.Group();

        for (let i = 0; i < nodeCount; i++) {
            const material = new THREE.MeshBasicMaterial({
                color: new THREE.Color().lerpColors(
                    new THREE.Color(0x6C63FF),
                    new THREE.Color(0x00D9FF),
                    Math.random()
                ),
                transparent: true,
                opacity: 0.6 + Math.random() * 0.4
            });

            const mesh = new THREE.Mesh(nodeGeometry, material);
            mesh.position.set(
                (Math.random() - 0.5) * 50,
                (Math.random() - 0.5) * 35,
                (Math.random() - 0.5) * 30
            );

            mesh.userData = {
                originalPos: mesh.position.clone(),
                speed: 0.2 + Math.random() * 0.5,
                phase: Math.random() * Math.PI * 2,
                amplitude: 0.5 + Math.random() * 1.5
            };

            nodes.push(mesh);
            nodeGroup.add(mesh);
        }

        scene.add(nodeGroup);

        // Lines between nearby nodes
        const lineGroup = new THREE.Group();
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x6C63FF,
            transparent: true,
            opacity: 0.08
        });

        function updateLines() {
            // Remove old lines
            while (lineGroup.children.length > 0) {
                const child = lineGroup.children[0];
                child.geometry.dispose();
                lineGroup.remove(child);
            }

            const maxDist = 12;

            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dist = nodes[i].position.distanceTo(nodes[j].position);
                    if (dist < maxDist) {
                        const points = [nodes[i].position.clone(), nodes[j].position.clone()];
                        const geometry = new THREE.BufferGeometry().setFromPoints(points);
                        const mat = lineMaterial.clone();
                        mat.opacity = 0.08 * (1 - dist / maxDist);
                        const line = new THREE.Line(geometry, mat);
                        lineGroup.add(line);
                    }
                }
            }
        }

        scene.add(lineGroup);

        // Large background glow particles
        const glowGeometry = new THREE.SphereGeometry(0.4, 8, 8);
        const glowCount = 15;
        for (let i = 0; i < glowCount; i++) {
            const glowMat = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0x6C63FF : 0x00D9FF,
                transparent: true,
                opacity: 0.03
            });
            const glow = new THREE.Mesh(glowGeometry, glowMat);
            glow.position.set(
                (Math.random() - 0.5) * 40,
                (Math.random() - 0.5) * 30,
                (Math.random() - 0.5) * 20
            );
            glow.scale.setScalar(2 + Math.random() * 4);
            scene.add(glow);
        }

        let lineUpdateCounter = 0;

        function animate() {
            requestAnimationFrame(animate);

            const time = Date.now() * 0.001;

            // Smooth mouse follow
            mouse.x += (mouse.targetX - mouse.x) * 0.05;
            mouse.y += (mouse.targetY - mouse.y) * 0.05;

            // Animate nodes floating
            nodes.forEach((node) => {
                const { speed, phase, amplitude, originalPos } = node.userData;
                node.position.x = originalPos.x + Math.sin(time * speed + phase) * amplitude;
                node.position.y = originalPos.y + Math.cos(time * speed + phase * 0.7) * amplitude * 0.6;
                node.position.z = originalPos.z + Math.sin(time * speed * 0.5 + phase) * amplitude * 0.3;
            });

            // Update lines periodically (every 5 frames for performance)
            lineUpdateCounter++;
            if (lineUpdateCounter % 5 === 0) {
                updateLines();
            }

            // Parallax rotation
            nodeGroup.rotation.y = mouse.x * 0.15;
            nodeGroup.rotation.x = mouse.y * 0.1;
            lineGroup.rotation.y = mouse.x * 0.15;
            lineGroup.rotation.x = mouse.y * 0.1;

            renderer.render(scene, camera);
        }

        animate();

        // Event listeners
        document.addEventListener('mousemove', (e) => {
            mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
            mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    // ========== ROTATING GLOBE SCENE ==========
    function initGlobeScene() {
        const canvas = document.getElementById('globeCanvas');
        if (!canvas) return;

        const wrapper = canvas.parentElement;
        const size = Math.min(wrapper.clientWidth, 600);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
        camera.position.z = 4;

        const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(size, size);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Wireframe globe
        const globeGeometry = new THREE.SphereGeometry(1.5, 40, 40);
        const globeMaterial = new THREE.MeshBasicMaterial({
            color: 0x6C63FF,
            wireframe: true,
            transparent: true,
            opacity: 0.12
        });
        const globe = new THREE.Mesh(globeGeometry, globeMaterial);
        scene.add(globe);

        // Inner glow sphere
        const innerGlobe = new THREE.Mesh(
            new THREE.SphereGeometry(1.48, 32, 32),
            new THREE.MeshBasicMaterial({
                color: 0x6C63FF,
                transparent: true,
                opacity: 0.03
            })
        );
        scene.add(innerGlobe);

        // Latitude lines
        for (let i = 0; i < 5; i++) {
            const lat = (i / 5) * Math.PI - Math.PI / 2 + 0.3;
            const radius = Math.cos(lat) * 1.52;
            const y = Math.sin(lat) * 1.52;
            const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
            const points2D = curve.getPoints(64);
            const points3D = points2D.map(p => new THREE.Vector3(p.x, y, p.y));
            const geometry = new THREE.BufferGeometry().setFromPoints(points3D);
            const material = new THREE.LineBasicMaterial({
                color: 0x00D9FF,
                transparent: true,
                opacity: 0.08
            });
            const line = new THREE.Line(geometry, material);
            scene.add(line);
        }

        // Job pin locations (lat, lon)
        const pinLocations = [
            { lat: 40.7, lon: -74.0, label: 'New York' },
            { lat: 51.5, lon: -0.1, label: 'London' },
            { lat: 35.7, lon: 139.7, label: 'Tokyo' },
            { lat: 28.6, lon: 77.2, label: 'New Delhi' },
            { lat: -33.9, lon: 18.4, label: 'Cape Town' },
            { lat: 37.8, lon: -122.4, label: 'San Francisco' },
            { lat: 1.35, lon: 103.8, label: 'Singapore' },
            { lat: 48.9, lon: 2.35, label: 'Paris' },
            { lat: -23.5, lon: -46.6, label: 'São Paulo' },
            { lat: 55.8, lon: 37.6, label: 'Moscow' },
            { lat: 25.3, lon: 55.3, label: 'Dubai' },
            { lat: -33.9, lon: 151.2, label: 'Sydney' },
        ];

        const pinGroup = new THREE.Group();
        const pinGeometry = new THREE.SphereGeometry(0.04, 8, 8);
        const pins = [];

        pinLocations.forEach((loc) => {
            const phi = (90 - loc.lat) * (Math.PI / 180);
            const theta = (loc.lon + 180) * (Math.PI / 180);
            const r = 1.52;

            const x = -(r * Math.sin(phi) * Math.cos(theta));
            const y = r * Math.cos(phi);
            const z = r * Math.sin(phi) * Math.sin(theta);

            const pinMat = new THREE.MeshBasicMaterial({
                color: 0x00D9FF,
                transparent: true,
                opacity: 0.9
            });
            const pin = new THREE.Mesh(pinGeometry, pinMat);
            pin.position.set(x, y, z);
            pins.push(pin);
            pinGroup.add(pin);

            // Glow ring
            const ringGeometry = new THREE.RingGeometry(0.05, 0.09, 16);
            const ringMat = new THREE.MeshBasicMaterial({
                color: 0x00D9FF,
                transparent: true,
                opacity: 0.3,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(ringGeometry, ringMat);
            ring.position.copy(pin.position);
            ring.lookAt(0, 0, 0);
            ring.userData.phase = Math.random() * Math.PI * 2;
            pinGroup.add(ring);
        });

        scene.add(pinGroup);

        // Connection arcs between some pins
        const connections = [
            [0, 1], [0, 5], [1, 7], [3, 6], [2, 6], [4, 10], [8, 0], [7, 9], [10, 11]
        ];

        connections.forEach(([a, b]) => {
            const startVec = pins[a].position.clone();
            const endVec = pins[b].position.clone();
            const midPoint = startVec.clone().add(endVec).multiplyScalar(0.5);
            midPoint.normalize().multiplyScalar(2.2);

            const curve = new THREE.QuadraticBezierCurve3(startVec, midPoint, endVec);
            const curvePoints = curve.getPoints(30);
            const curveGeom = new THREE.BufferGeometry().setFromPoints(curvePoints);
            const curveMat = new THREE.LineBasicMaterial({
                color: 0x6C63FF,
                transparent: true,
                opacity: 0.15
            });
            const arcLine = new THREE.Line(curveGeom, curveMat);
            pinGroup.add(arcLine);
        });

        let isGlobeVisible = false;

        function animate() {
            requestAnimationFrame(animate);

            if (!isGlobeVisible) {
                const rect = canvas.getBoundingClientRect();
                if (rect.top < window.innerHeight && rect.bottom > 0) {
                    isGlobeVisible = true;
                }
                return;
            }

            const time = Date.now() * 0.001;

            globe.rotation.y += 0.003;
            innerGlobe.rotation.y += 0.003;
            pinGroup.rotation.y += 0.003;

            // Animate pin pulses
            pinGroup.children.forEach((child) => {
                if (child.userData.phase !== undefined) {
                    const scale = 1 + Math.sin(time * 2 + child.userData.phase) * 0.3;
                    child.scale.setScalar(scale);
                    child.material.opacity = 0.3 * (1 / scale);
                }
            });

            renderer.render(scene, camera);
        }

        animate();

        window.addEventListener('resize', () => {
            const newSize = Math.min(wrapper.clientWidth, 600);
            renderer.setSize(newSize, newSize);
        });
    }

    // Initialize when DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initHeroScene();
            initGlobeScene();
        });
    } else {
        initHeroScene();
        initGlobeScene();
    }
})();
