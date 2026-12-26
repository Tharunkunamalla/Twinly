import React, { useEffect, useRef } from "react";
import * as T from "three";
export default function Orbit() {
  const holder = useRef();
  useEffect(() => {
    const el = holder.current;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    el.append(renderer.domElement);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 2000);
    camera.position.z = 600;
    const light = new T.DirectionalLight(0xfffaff, 2.4);
    light.position.set(-3, 6, 5);
    scene.add(light, new T.HemisphereLight(0xffffff, 0xe1b8ff, 1.85));
    const ring = new T.TorusGeometry(22, 8, 24, 64);
    const star = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        r = i % 2 ? 12 : 25;
      star[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r);
    }
    star.closePath();
    const spark = new T.ExtrudeGeometry(star, {
      depth: 6,
      bevelSize: 4,
      bevelThickness: 5,
      bevelSegments: 6,
    });
    const ball = new T.SphereGeometry(10, 32, 24);
    const items = [
      [ring, 0.12, 0.76, 0xff8244],
      [spark, 0.72, 0.105, 0xffc523],
      [ball, 0.055, 0.26, 0xc2a0ff],
      [spark, 0.46, 0.91, 0xff80c3],
      [ring, 0.89, 0.29, 0x9460ff],
      [ball, 0.98, 0.74, 0xff9964],
    ];
    for (const item of items) {
      const mesh = new T.Mesh(
        item[0],
        new T.MeshStandardMaterial({ color: item[3], roughness: 0.32 }),
      );
      scene.add(mesh);
      item.push(mesh);
    }
    let x = 0,
      y = 0;
    const move = (e) => {
      x = e.clientX / innerWidth - 0.5;
      y = e.clientY / innerHeight - 0.5;
    };
    const resize = () => {
      camera.right = el.clientWidth;
      camera.bottom = -el.clientHeight;
      camera.left = camera.top = 0;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.addEventListener("pointermove", move);
    renderer.setAnimationLoop((time) => {
      if (el.getBoundingClientRect().bottom < 0) return;
      const t = reduced ? 0 : time / 1000;
      items.forEach(([g, u, v, c, m], i) => {
        const d = reduced ? 0 : 15 + i * 5;
        m.position.set(
          u * el.clientWidth + x * d,
          -v * el.clientHeight -
            y * d +
            Math.sin(t + i) * 13 -
            scrollY * d * 0.011,
          0,
        );
        m.rotation.set(
          0.45 + Math.sin(t * 0.6 + i) * 0.35,
          g === ring ? 0.9 : -0.35,
          0.6 * i + t * 0.42 + scrollY * d * 0.0002,
        );
        m.scale.setScalar(Math.min(1, el.clientWidth / 720));
      });
      renderer.render(scene, camera);
    });
    return () => {
      window.removeEventListener("pointermove", move);
      ro.disconnect();
      renderer.setAnimationLoop(null);
      items.forEach(([g, , , , m]) => {
        g.dispose();
        m.material.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  return (
    <div
      ref={holder}
      aria-hidden
      className="absolute inset-0 pointer-events-none"
    />
  );
}
