/* s1 — الهوك: جمهور كبير ثلاثي الأبعاد يظهر من أول فريم، ثم «لا أحد يشتري» فيخفت الجمهور.
   هوك الشاشة (6 كلمات أو أقل، مختلف عن المنطوق) ظاهر من الثانية 0. */
MOTION.scene({
  id: 's1',
  setup(ctx) {
    const { THREE, P } = ctx, r = ctx.rng('crowd');
    this.st = ctx.stage3D({ fov: 26, camera: [0, 9, 26], lookAt: [0, 2.6, 0], env: 'room', tone: 'neutral', exposure: 0.95 });
    this.st.add(new THREE.HemisphereLight(0xffffff, 0x223355, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(4, 9, 6); this.st.add(sun);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(7.5, 64), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.bg).offsetHSL(0, 0, 0.025), roughness: 1, envMapIntensity: 0.1 }));
    floor.rotation.x = -Math.PI / 2; this.st.add(floor);
    const cols = 9, rows = 7, n = cols * rows;
    this.people = [];
    for (let i = 0; i < n; i++) {
      const cx = i % cols, cz = Math.floor(i / cols);
      const x = (cx - (cols - 1) / 2) * 1.25 + r.range(-0.22, 0.22), z = (cz - (rows - 1) / 2) * 1.2 + r.range(-0.2, 0.2);
      this.people.push({ x, z, d: Math.hypot(x, z), h: r.range(0.9, 1.1), tilt: r.range(-0.08, 0.08) });
    }
    this.mat = new THREE.MeshStandardMaterial({ color: P.mut, roughness: 0.6, metalness: 0.05, envMapIntensity: 0.35 });
    this.body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.36, 0.78, 20), this.mat, n);
    this.head = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.27, 3), this.mat, n);
    this.st.add(this.body, this.head);
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3();
    this.cMut = new THREE.Color(P.mut); this.cDim = new THREE.Color(P.mut).lerp(new THREE.Color(P.bg), 0.55);
  },
  draw(t, lt, ctx) {
    const { X, P, at, E, W } = ctx;
    // خلفية + توهّج خفيف خلف الجمهور
    X.fillStyle = P.bg; X.fillRect(0, 0, W, ctx.H);
    const g = X.createRadialGradient(540, 1080, 60, 540, 1080, 820); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    X.fillStyle = g; X.fillRect(0, 0, W, ctx.H);
    // الجمهور: يظهر موجةً من المركز للخارج من أول فريم
    const wBuy = ctx.wordTime('l1', -1), dim = at(t, wBuy.s, wBuy.s + 0.5, 'cubicOut');
    this.mat.color.copy(this.cMut).lerp(this.cDim, dim);
    this.people.forEach((p, i) => {
      const k = E.springK(ctx.prog(lt, -0.45 + p.d * 0.11, 0.05 + p.d * 0.11));   // المركز ظاهر من أول فريم
      const sc = Math.max(0.001, k) * p.h, bob = 0.04 * Math.sin(lt * 3 + i);
      this.e.set(0, 0, p.tilt); this.q.setFromEuler(this.e);
      this.v.set(p.x, 0.39 * sc + bob, p.z); this.s.set(sc, sc, sc); this.m4.compose(this.v, this.q, this.s); this.body.setMatrixAt(i, this.m4);
      this.v.set(p.x, (0.78 + 0.27) * sc + bob, p.z); this.m4.compose(this.v, this.q, this.s); this.head.setMatrixAt(i, this.m4);
    });
    this.body.instanceMatrix.needsUpdate = true; this.head.instanceMatrix.needsUpdate = true;
    this.st.orbit(-0.32 + 0.45 * at(lt, 0, 3.8, 'sineInOut'), 0.42, 28 - 2.5 * at(lt, 0, 3.4, 'cubicOut'), [0, 1.1, 0]);
    this.st.draw(X);
    // هوك الشاشة — من الثانية 0
    const L = ctx.text.layout(X, 'لماذا لا يشتري جمهورك؟', { family: 'display', weight: 900, size: 100, maxWidth: 900 });
    ctx.text.drawLayout(X, L, 540, 420, { align: 'center', color: P.ink, perWord: (i) => ({ dy: -6 * ctx.beatPulse(t, 9) * (i % 2 ? 1 : -1) }) });   // ظاهر كاملاً من الفريم 0
    ctx.drawPath(X, [[860, 470 + L.height], [540, 478 + L.height], [220, 468 + L.height]], at(lt, 0.2, 0.9, 'cubicInOut'), { width: 12, color: P.acc });
    // «لا أحد يشتري»: شارة تظهر مع آخر كلمة
    const kb = at(t, wBuy.s - 0.05, wBuy.s + 0.35, 'expoOut');
    if (kb > 0) {
      X.save(); X.translate(540, 1440); X.scale(0.94 + 0.06 * kb, 0.94 + 0.06 * kb); X.globalAlpha = kb;
      X.fillStyle = P.acc; X.beginPath(); X.roundRect(-250, -70, 500, 120, 60); X.fill();
      ctx.text(X, 'لا أحد يشتري', 0, 14, { family: 'display', weight: 900, size: 62, color: '#FFFFFF' });
      X.restore();
    }
  },
});
