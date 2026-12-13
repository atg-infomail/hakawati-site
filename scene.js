/* الحكواتي — مشهد ثلاثي الأبعاد: فانوس في الليل */
(function () {
  if (!window.THREE) return;
  var canvas = document.getElementById('stage');
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x0a0409, 1);

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0409, 0.055);

  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(0, 0.15, 7.2);

  /* ---------- الفانوس ---------- */
  var lantern = new THREE.Group();
  scene.add(lantern);

  var copper = new THREE.MeshStandardMaterial({
    color: 0xc8892f, metalness: 0.95, roughness: 0.32,
    emissive: 0x3a1f06, emissiveIntensity: 0.6
  });
  var copperDark = new THREE.MeshStandardMaterial({
    color: 0x8a5a1d, metalness: 0.9, roughness: 0.45
  });
  var glass = new THREE.MeshPhysicalMaterial({
    color: 0xffd9a0, metalness: 0, roughness: 0.08,
    transmission: 0.72, thickness: 0.6, transparent: true, opacity: 0.55,
    emissive: 0xffb457, emissiveIntensity: 1.35
  });

  // قاعدة
  var base = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 1.0, 0.22, 24), copper);
  base.position.y = -1.35;
  lantern.add(base);

  // بدن الفانوس (زجاج مضيء)
  var body = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.85, 24, 1, true), glass);
  body.position.y = -0.32;
  lantern.add(body);

  // أضلاع نحاسية
  for (var i = 0; i < 8; i++) {
    var a = (i / 8) * Math.PI * 2;
    var rib = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.85, 8), copperDark);
    rib.position.set(Math.cos(a) * 0.73, -0.32, Math.sin(a) * 0.73);
    lantern.add(rib);
  }

  // حلقتان
  var ringA = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.045, 10, 40), copper);
  ringA.rotation.x = Math.PI / 2; ringA.position.y = 0.55; lantern.add(ringA);
  var ringB = ringA.clone(); ringB.position.y = -1.18; lantern.add(ringB);

  // قبّة
  var dome = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.62, 24, 1, true), copper);
  dome.position.y = 0.86; lantern.add(dome);

  // حلقة التعليق
  var hook = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 24), copper);
  hook.position.y = 1.28; lantern.add(hook);
  var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), copper);
  stem.position.y = 1.14; lantern.add(stem);

  // الشمعة/اللهب
  var flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffd08a })
  );
  flame.position.y = -0.55;
  lantern.add(flame);

  /* ---------- الضوء ---------- */
  var warm = new THREE.PointLight(0xffb066, 9, 22, 2);
  warm.position.set(0, -0.4, 0.2);
  lantern.add(warm);

  var rim = new THREE.DirectionalLight(0x6f8fa8, 0.55);
  rim.position.set(-4, 3, 4);
  scene.add(rim);

  var amb = new THREE.AmbientLight(0x2a1620, 1.1);
  scene.add(amb);

  /* ---------- غبار الضوء ---------- */
  var COUNT = 900;
  var geo = new THREE.BufferGeometry();
  var pos = new Float32Array(COUNT * 3);
  var seeds = new Float32Array(COUNT);
  for (var p = 0; p < COUNT; p++) {
    pos[p * 3] = (Math.random() - 0.5) * 18;
    pos[p * 3 + 1] = (Math.random() - 0.5) * 12;
    pos[p * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    seeds[p] = Math.random() * Math.PI * 2;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  var dustMat = new THREE.PointsMaterial({
    color: 0xe8c48a, size: 0.035, transparent: true, opacity: 0.75,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  var dust = new THREE.Points(geo, dustMat);
  scene.add(dust);

  /* ---------- أرضية خفيفة ---------- */
  var floor = new THREE.Mesh(
    new THREE.CircleGeometry(9, 48),
    new THREE.MeshStandardMaterial({ color: 0x160910, roughness: 1, metalness: 0 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.1;
  scene.add(floor);

  /* ---------- تفاعل المؤشر ---------- */
  var target = { x: 0, y: 0 };
  var current = { x: 0, y: 0 };

  function onMove(cx, cy) {
    var w = window.innerWidth, h = window.innerHeight;
    target.x = ((cx / w) - 0.5) * 2;
    target.y = ((cy / h) - 0.5) * 2;
  }
  window.addEventListener('mousemove', function (e) { onMove(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  /* ---------- تحجيم ---------- */
  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- الحركة ---------- */
  var clock = new THREE.Clock();
  var baseY = 0.25;

  function tick() {
    var t = clock.getElapsedTime();

    current.x += (target.x - current.x) * 0.045;
    current.y += (target.y - current.y) * 0.045;

    // تأرجح الفانوس كأنه معلّق
    lantern.rotation.z = Math.sin(t * 0.55) * 0.045 + current.x * 0.10;
    lantern.rotation.y = t * 0.12 + current.x * 0.35;
    lantern.position.y = baseY + Math.sin(t * 0.8) * 0.09 - current.y * 0.12;

    // نبض الضوء
    var flicker = 0.86 + Math.sin(t * 6.1) * 0.06 + Math.sin(t * 2.3) * 0.05;
    warm.intensity = 9 * flicker;
    glass.emissiveIntensity = 1.2 * flicker;
    flame.scale.setScalar(0.92 + flicker * 0.12);

    // غبار يطفو
    var arr = geo.attributes.position.array;
    for (var i = 0; i < COUNT; i++) {
      arr[i * 3 + 1] += 0.0022 + Math.sin(t * 0.6 + seeds[i]) * 0.0016;
      arr[i * 3] += Math.sin(t * 0.35 + seeds[i]) * 0.0012;
      if (arr[i * 3 + 1] > 6) arr[i * 3 + 1] = -6;
    }
    geo.attributes.position.needsUpdate = true;
    dust.rotation.y = t * 0.02;

    // كاميرا تتنفّس
    camera.position.x = current.x * 0.5;
    camera.position.y = 0.15 - current.y * 0.28 + Math.sin(t * 0.4) * 0.04;
    camera.lookAt(0, -0.15, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
})();
