/* s3 — «عرض واضح، صفحة بيع، ومتابعة تلقائية»: ثلاث بطاقات ثلاثية الأبعاد تدخل كلٌّ مع كلمتها، ويصل بينها خط. */
const PARTS = [['عرض واضح', 0], ['صفحة بيع', 2], ['متابعة تلقائية', 4]];   // [النص، رقم أول كلمة في l3]
MOTION.scene({
  id: 's3',
  setup(ctx) {
    const { THREE, P } = ctx;
    this.st = ctx.stage3D({ fov: 30, camera: [0, 0, 16], env: 'room', tone: 'neutral' });
    this.st.add(new THREE.HemisphereLight(0xffffff, 0x223355, 0.8));
    const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(-4, 6, 8); this.st.add(key);
    const geo = new ctx.RoundedBoxGeometry(3.5, 1.15, 0.26, 6, 0.18);
    this.cards = PARTS.map(([label], i) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: P.paper, roughness: 0.45, envMapIntensity: 0.35 })));
      const tx = ctx.textPlane(label, { family: 'display', weight: 900, size: 150, height: 0.78, color: P.pen }); const tw = 0.78 * tx.userData.textInfo.aspect;
      if (tw > 2.3) tx.scale.setScalar(2.3 / tw); tx.position.set(0.38, 0, 0.14); g.add(tx);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 40), new THREE.MeshStandardMaterial({ color: P.acc, roughness: 0.4 }));
      disc.rotation.x = Math.PI / 2; disc.position.set(-1.3, 0, 0.16); g.add(disc);
      const num = ctx.textPlane(String(i + 1), { family: 'num', weight: 900, size: 160, height: 0.55, color: '#FFFFFF' }); num.position.set(-1.3, -0.02, 0.26); g.add(num);
      g.userData.y = 1.85 - i * 1.6; this.st.add(g); return g;
    });
    this.link = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 12), new THREE.MeshBasicMaterial({ color: P.acc }));
    this.st.add(this.link);
  },
  draw(t, lt, ctx) {
    const { X, P, at, E } = ctx;
    X.fillStyle = P.bg; X.fillRect(0, 0, ctx.W, ctx.H);
    ctx.text(X, 'نظام البيع', 540, 330, { family: 'display', weight: 900, size: 92, color: P.ink, alpha: at(lt, 0, 0.35) });
    let last = 0;
    this.cards.forEach((g, i) => {
      const s = ctx.wordTime('l3', PARTS[i][1]).s, k = ctx.prog(t, s - 0.12, s + 0.55), sp = E.springK(k);
      g.visible = k > 0; if (k > 0) last = Math.max(last, g.userData.y);
      g.position.set((1 - sp) * (i % 2 ? 6 : -6), g.userData.y, (1 - sp) * -4);
      g.rotation.set(0.08 * Math.sin(lt * 1.3 + i), (1 - sp) * (i % 2 ? -1.2 : 1.2) + 0.12 * Math.sin(lt * 0.9 + i * 2), 0);
    });
    // الخط بين البطاقات ينمو مع آخر بطاقة دخلت
    const kl = at(t, ctx.wordTime('l3', 2).s, ctx.wordTime('l3', 4).s + 0.5, 'cubicInOut'), len = 3.2 * kl;
    this.link.visible = kl > 0.01; this.link.scale.set(1, Math.max(len, 0.001), 1); this.link.position.set(-1.3, 1.85 - len / 2, -0.2);
    this.st.orbit(-0.12 + 0.24 * at(lt, 0, ctx.scene.dur, 'sineInOut'), 0.04, 16, [0, 0.1, 0]);
    this.st.draw(X);
  },
});
