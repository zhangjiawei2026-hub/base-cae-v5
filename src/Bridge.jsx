import React, {
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
  useState,
} from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { sampleValue, resultColor } from "./model";
import { createDemandRenderer } from "./interaction";
export const Bridge = forwardRef(function Bridge(
  {
    section,
    nodeIds = [],
    selectionTarget = "element",
    onSelectNodes,
    opacity = 1,
    inactiveIds = [],
    selected,
    onSelect,
    onSelectRange,
    result,
    resultType,
    loadCase,
    grid,
    previewLoad,
    previewRange,
    showLabels,
    sectionMode,
    selectedIds = [selected],
    hiddenIds = [],
    display = {
      wireframe: false,
      mesh: true,
      nodes: true,
      supports: true,
      loads: true,
    },
  },
  ref,
) {
  const host = useRef(),
    api = useRef(),
    current = useRef({});
  const [error, setError] = useState("");
  current.current = {
    onSelect,
    onSelectRange,
    selected,
    selectionTarget,
    onSelectNodes,
  };
  useImperativeHandle(
    ref,
    () => ({
      zoom(n) {
        const a = api.current;
        if (a) {
          a.camera.zoom = Math.max(
            0.4,
            Math.min(a.controls.maxZoom, a.camera.zoom * n),
          );
          a.camera.updateProjectionMatrix();
          a.invalidate();
        }
      },
      reset() {
        const a = api.current;
        if (a) {
          if (a.sectionMode) {
            a.camera.position.set(0, 0, 140);
            a.camera.up.set(0, 1, 0);
            a.controls.target.set(0, 0, 0);
            a.camera.zoom = a.sectionZoom || 7;
            a.camera.updateProjectionMatrix();
            a.controls.update();
            a.invalidate();
          } else a.reset();
        }
      },
      view(name) {
        const a = api.current;
        if (!a) return;
        a.controls.target.set(0, 0, 1);
        const views = {
          top: [0, 0, 140],
          bottom: [0, 0, -140],
          front: [0, -140, 4],
          back: [0, 140, 4],
          "left-view": [-140, 0, 4],
          "right-view": [140, 0, 4],
          iso: [-32, -125, 72],
          "iso-left": [-100, -95, 72],
          "iso-right": [100, -95, 72],
        };
        a.camera.position.set(...(views[name] || views.iso));
        a.camera.up.set(
          0,
          name === "top" || name === "bottom" ? 1 : 0,
          name === "top" || name === "bottom" ? 0 : 1,
        );
        a.controls.maxPolarAngle = Math.PI;
        a.camera.zoom = 1;
        a.camera.updateProjectionMatrix();
        a.controls.update();
      },
      screenshot() {
        const a = api.current;
        if (a) {
          a.renderer.render(a.scene, a.camera);
          const link = document.createElement("a");
          link.download = "Base-CAE-当前视图.png";
          link.href = a.renderer.domElement.toDataURL("image/png");
          link.click();
        }
      },
      mode(mode) {
        const a = api.current;
        if (a) {
          a.tool = mode;
          a.controls.mouseButtons.LEFT =
            mode === "pan"
              ? THREE.MOUSE.PAN
              : ["select", "box"].includes(mode)
                ? null
                : THREE.MOUSE.ROTATE;
        }
      },
    }),
    [],
  );
  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
      });
    } catch {
      setError(
        "当前浏览器未启用 WebGL，无法显示可交互模型。请启用硬件加速后重试。",
      );
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor("#f7f9fc");
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const backdrop = document.createElement("canvas");
    backdrop.width = 2;
    backdrop.height = 256;
    const bg = backdrop.getContext("2d");
    const wash = bg.createLinearGradient(0, 0, 0, 256);
    wash.addColorStop(0, "#fbfcfe");
    wash.addColorStop(1, "#e7edf4");
    bg.fillStyle = wash;
    bg.fillRect(0, 0, 2, 256);
    const backdropTexture = new THREE.CanvasTexture(backdrop);
    backdropTexture.colorSpace = THREE.SRGBColorSpace;
    scene.background = backdropTexture;
    const camera = new THREE.OrthographicCamera(-70, 70, 40, -40, 0.1, 600);
    camera.up.set(0, 0, 1);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;
    controls.minZoom = 0.4;
    controls.maxZoom = 6;
    controls.maxPolarAngle = Math.PI * 0.49;
    const reset = () => {
      camera.position.set(-32, -125, 72);
      camera.zoom = 1;
      controls.target.set(0, 0, -1);
      camera.updateProjectionMatrix();
      controls.update();
    };
    reset();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xa9b7c4, 2));
    let light = new THREE.DirectionalLight(0xffffff, 2.3);
    light.position.set(-30, -40, 100);
    scene.add(light);
    const model = new THREE.Group();
    scene.add(model);
    const ground = new THREE.GridHelper(200, 40, 0xbccde0, 0xd5dfea);
    ground.rotation.x = Math.PI / 2;
    ground.position.z = -8.3;
    scene.add(ground);
    const axes = new THREE.AxesHelper(7);
    axes.position.set(-52, -13, -8);
    scene.add(axes);
    const origin = new THREE.Mesh(new THREE.SphereGeometry(.2,8,8),new THREE.MeshBasicMaterial({color:0x5a6b7b}));
    axes.add(origin);
    const axisTextures = [];
    for (const [label, color, position] of [
      ["X", "#cf4a4a", [9, 0, 0]],
      ["Y", "#42a46a", [0, 9, 0]],
      ["Z", "#3889cb", [0, 0, 9]],
    ]) {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = color;
      ctx.font = "bold 29px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 32, 34);
      const texture = new THREE.CanvasTexture(canvas);
      axisTextures.push(texture);
      const marker = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: texture, depthTest: false }),
      );
      marker.position.set(...position);
      marker.scale.set(2.1, 2.1, 1);
      axes.add(marker);
    }
    const scheduler = createDemandRenderer({
      request: requestAnimationFrame,
      cancel: cancelAnimationFrame,
      update: () => controls.update(),
      render: () => {
        renderer.render(scene, camera);
        el.dataset.renderCount = String(renderer.info.render.frame);
      },
    });
    controls.addEventListener("change", scheduler.invalidate);
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      const view = Math.max(60, (24 * w) / h);
      camera.left = -view;
      camera.right = view;
      camera.top = (view * h) / w;
      camera.bottom = (-view * h) / w;
      camera.updateProjectionMatrix();
      scheduler.invalidate();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    const ray = new THREE.Raycaster();
    let down;
    const marquee = document.createElement("div");
    marquee.className = "selection-marquee";
    el.appendChild(marquee);
    const pd = (e) => {
      if (e.button !== 0 || api.current?.sectionMode) return;
      down = { x: e.clientX, y: e.clientY };
    };
    const pm = (e) => {
      if (!down || api.current?.tool !== "box") return;
      const b = el.getBoundingClientRect();
      Object.assign(marquee.style, {
        display: "block",
        left: Math.min(down.x, e.clientX) - b.left + "px",
        top: Math.min(down.y, e.clientY) - b.top + "px",
        width: Math.abs(e.clientX - down.x) + "px",
        height: Math.abs(e.clientY - down.y) + "px",
      });
    };
    const pu = (e) => {
      marquee.style.display = "none";
      if (!down) return;
      const b = el.getBoundingClientRect();
      const start = down;
      down = null;
      if (api.current?.tool === "box") {
        const ids = new Set();
        for (const obj of model.children) {
          const key = current.current.selectionTarget;
          if (!obj.userData[key]) continue;
          const p = obj.position.clone().project(camera);
          const x = ((p.x + 1) * b.width) / 2 + b.left,
            y = ((1 - p.y) * b.height) / 2 + b.top;
          if (
            x >= Math.min(start.x, e.clientX) &&
            x <= Math.max(start.x, e.clientX) &&
            y >= Math.min(start.y, e.clientY) &&
            y <= Math.max(start.y, e.clientY)
          )
            ids.add(obj.userData[current.current.selectionTarget]);
        }
        (current.current.selectionTarget === "node"
          ? current.current.onSelectNodes
          : current.current.onSelectRange)?.([...ids].sort((a, b) => a - b));
        return;
      }
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) return;
      if (current.current.selectionTarget === "node") {
        let nearest = null,
          distance = 14;
        for (const obj of model.children) {
          if (!obj.userData.node) continue;
          const p = obj.position.clone().project(camera);
          const d = Math.hypot(
            ((p.x + 1) * b.width) / 2 + b.left - e.clientX,
            ((1 - p.y) * b.height) / 2 + b.top - e.clientY,
          );
          if (d < distance) {
            distance = d;
            nearest = obj.userData.node;
          }
        }
        if (nearest) current.current.onSelectNodes?.([nearest]);
        return;
      }
      ray.setFromCamera(
        new THREE.Vector2(
          ((e.clientX - b.left) / b.width) * 2 - 1,
          (-(e.clientY - b.top) / b.height) * 2 + 1,
        ),
        camera,
      );
      const hit = ray
        .intersectObjects(model.children, true)
        .find((x) => x.object.userData.element);
      if (hit) current.current.onSelect(hit.object.userData.element);
    };
    renderer.domElement.addEventListener("pointerdown", pd);
    renderer.domElement.addEventListener("pointermove", pm);
    renderer.domElement.addEventListener("pointerup", pu);

    const pc = () => {
      down = null;
      marquee.style.display = "none";
    };
    renderer.domElement.addEventListener("pointercancel", pc);
    renderer.domElement.addEventListener("lostpointercapture", pc);
    api.current = {
      scene,
      camera,
      controls,
      model,
      renderer,
      ground,
      reset,
      invalidate: scheduler.invalidate,
    };
    scheduler.invalidate();
    return () => {
      scheduler.dispose();
      observer.disconnect();
      controls.removeEventListener("change", scheduler.invalidate);
      renderer.domElement.removeEventListener("pointerdown", pd);
      renderer.domElement.removeEventListener("pointermove", pm);
      renderer.domElement.removeEventListener("pointerup", pu);
      renderer.domElement.removeEventListener("pointercancel", pc);
      renderer.domElement.removeEventListener("lostpointercapture", pc);
      controls.dispose();
      scene.traverse((x) => {
        x.geometry?.dispose();
        if (x.material) {
          (Array.isArray(x.material) ? x.material : [x.material]).forEach((m) =>
            m.dispose(),
          );
        }
      });
      axisTextures.forEach((texture) => texture.dispose());
      backdropTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      marquee.remove();
      api.current = null;
    };
  }, []);
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const wasSection = a.sectionMode;
    a.ground.visible = grid;
    a.sectionMode = sectionMode;
    const g = a.model;
    while (g.children.length) {
      const o = g.children[0];
      o.traverse((x) => {
        x.geometry?.dispose();
        if (x.material)
          (Array.isArray(x.material) ? x.material : [x.material]).forEach((m) =>
            m.dispose(),
          );
      });
      g.remove(o);
    }
    const addBox = (sx, sy, sz, x, y, z, color, edges = true, element) => {
      const geo = new THREE.BoxGeometry(sx, sy, sz);
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.65,
        metalness: 0.06,
        wireframe: display.wireframe,
        transparent: opacity < 1,
        opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      if (element) mesh.userData.element = element;
      g.add(mesh);
      if (edges && display.mesh) {
        const line = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          new THREE.LineBasicMaterial({
            color: element === selected ? 0xda9d16 : 0x7f96a8,
            transparent: true,
            opacity: 0.65,
          }),
        );
        line.position.copy(mesh.position);
        g.add(line);
      }
      return mesh;
    };
    const width = section.width,
      height = section.height,
      bottomWidth = width * 0.65;
    for (let i = 0; i < 100; i++) {
      if (hiddenIds.includes(i + 1)) continue;
      const x = -50 + i + 0.5;
      const value = sampleValue(i / 99, resultType, loadCase);
      const displacement = result && resultType === "位移" ? value * 0.12 : 0;
      const picked = selectedIds.includes(i + 1);
      const c = result
        ? new THREE.Color(resultColor(value, resultType))
        : picked
          ? 0xf5b544
          : inactiveIds.includes(i + 1)
            ? 0xe1e5ea
            : 0x9fb7cb;
      const z = 3 + displacement;
      addBox(0.985, width, section.top, x, 0, z, c, true, i + 1);
      addBox(
        0.985,
        bottomWidth,
        section.bottom,
        x,
        0,
        z - height,
        c,
        true,
        i + 1,
      );
      addBox(
        0.985,
        section.web,
        height,
        x,
        -bottomWidth / 2,
        z - height / 2,
        c,
        true,
        i + 1,
      );
      addBox(
        0.985,
        section.web,
        height,
        x,
        bottomWidth / 2,
        z - height / 2,
        c,
        true,
        i + 1,
      );
      const meshPoints = [];
      for (let j = 1; j < 4; j++) {
        const yy = -width / 2 + (width * j) / 4;
        meshPoints.push(
          new THREE.Vector3(x - 0.49, yy, z + section.top / 2 + 0.01),
          new THREE.Vector3(x + 0.49, yy, z + section.top / 2 + 0.01),
        );
      }
      const meshLines = new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(meshPoints),
        new THREE.LineBasicMaterial({
          color: picked ? 0xdda323 : 0x829bae,
          transparent: true,
          opacity: 0.46,
        }),
      );
      if (display.mesh) g.add(meshLines);
      else {
        meshLines.geometry.dispose();
        meshLines.material.dispose();
      }
      if (result && resultType === "内力") {
        const h = Math.abs(value) / 270;
        addBox(
          0.12,
          0.12,
          Math.max(h, 0.02),
          x,
          -width / 2 - 0.6,
          z - height + (value > 0 ? h / 2 : -h / 2),
          value > 0 ? 0x36cfc9 : 0x1677ff,
          false,
        );
      }
    }
    if (display.supports)
      if (display.nodes)
        for (let i = 0; i <= 100; i++) {
          if (hiddenIds.includes(Math.min(i + 1, 100))) continue;
          const picked = nodeIds.includes(i + 1);
          const sphere = new THREE.Mesh(
            new THREE.SphereGeometry(picked ? 0.32 : 0.16, 8, 8),
            new THREE.MeshBasicMaterial({
              color: picked ? 0xe6a018 : 0x537b9c,
              depthTest: false,
            }),
          );
          sphere.position.set(i - 50, 0, 3.22);
          sphere.userData.node = i + 1;
          sphere.renderOrder = 5;
          g.add(sphere);
        }
    for (const x of [-48, -16, 16, 48]) {
      addBox(2.4, bottomWidth + 1, 1, x, 0, 2 - height, 0xa7b9c8);
      addBox(1.8, 2.8, 9 - height, x, 0, -2.5 - height / 2, 0xb9c6d0);
      addBox(4, 5, 0.65, x, 0, -8, 0xcbd4dc);
      for (const y of [-1.9, 1.9]) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.65, 0.85, 4),
          new THREE.MeshStandardMaterial({ color: 0x4b9969 }),
        );
        cone.rotation.x = Math.PI / 2;
        cone.position.set(x, y, -7.6);
        g.add(cone);
      }
    }
    if (display.loads && previewLoad && previewRange) {
      const first =
          previewRange.first ??
          Number(String(previewRange.range).split(/[–-]/)[0]),
        last =
          previewRange.last ??
          Number(String(previewRange.range).split(/[–-]/).at(-1));
      const ids = (
        previewRange.ids ||
        Array.from(
          { length: Math.max(0, last - first + 1) },
          (_, i) => first + i,
        )
      ).filter((id) => !hiddenIds.includes(id));
      const count = Math.min(12, ids.length);
      for (let i = 0; i < count; i++) {
        const id =
          ids[Math.round((i * (ids.length - 1)) / Math.max(1, count - 1))];
        const arrow = new THREE.ArrowHelper(
          new THREE.Vector3(0, 0, -1),
          new THREE.Vector3(id - 50.5, 0, 10),
          6,
          0xf5b544,
          1,
          0.55,
        );
        g.add(arrow);
      }
    }
    if (sectionMode) {
      while (g.children.length) {
        const o = g.children[0];
        o.traverse((x) => {
          x.geometry?.dispose();
          if (x.material)
            (Array.isArray(x.material) ? x.material : [x.material]).forEach(
              (m) => m.dispose(),
            );
        });
        g.remove(o);
      }
      const shape = new THREE.Shape();
      shape.moveTo(-width / 2, height / 2);
      shape.lineTo(width / 2, height / 2);
      shape.lineTo(bottomWidth / 2, -height / 2);
      shape.lineTo(-bottomWidth / 2, -height / 2);
      shape.closePath();
      const hole = new THREE.Path();
      hole.moveTo(-bottomWidth / 2 + section.web, -height / 2 + section.bottom);
      hole.lineTo(bottomWidth / 2 - section.web, -height / 2 + section.bottom);
      hole.lineTo(width / 2 - section.web * 2, height / 2 - section.top);
      hole.lineTo(-width / 2 + section.web * 2, height / 2 - section.top);
      hole.closePath();
      shape.holes.push(hole);
      const m = new THREE.Mesh(
        new THREE.ShapeGeometry(shape),
        new THREE.MeshBasicMaterial({
          color: 0xb3c6d5,
          side: THREE.DoubleSide,
        }),
      );
      g.add(m);
      const line = new THREE.LineSegments(
        new THREE.EdgesGeometry(m.geometry),
        new THREE.LineBasicMaterial({ color: 0x1677ff }),
      );
      g.add(line);
      a.controls.maxZoom = 12;
      a.sectionZoom = Math.min(
        7,
        (a.camera.right - a.camera.left) / (width * 1.35),
        (a.camera.top - a.camera.bottom) / (height * 2),
      );
      if (!wasSection) {
        a.camera.position.set(0, 0, 140);
        a.camera.up.set(0, 1, 0);
        a.controls.target.set(0, 0, 0);
        a.camera.zoom = a.sectionZoom;
        a.camera.updateProjectionMatrix();
      }
      a.controls.enableRotate = false;
      a.ground.position.z = -0.05;
      a.ground.scale.setScalar(0.1);
      a.ground.visible = grid;
    } else {
      a.controls.maxZoom = 6;
      a.controls.enableRotate = true;
      if (wasSection) a.camera.up.set(0, 0, 1);
      a.ground.position.z = -8.3;
      a.ground.scale.setScalar(1);
      a.ground.visible = grid;
      if (wasSection) a.reset();
    }
    a.controls.update();
    a.invalidate();
  }, [
    section,
    selected,
    result,
    resultType,
    loadCase,
    grid,
    previewLoad,
    previewRange,
    sectionMode,
    selectedIds,
    hiddenIds,
    nodeIds,
    opacity,
    inactiveIds,
    display,
  ]);
  return (
    <div
      className="bridge-host"
      ref={host}
      aria-label={
        sectionMode
          ? "二维截面工作区"
          : "三维桥梁模型，可拖动旋转，滚轮缩放，点击选择单元"
      }
    >
      {error && <div className="webgl-error">{error}</div>}
    </div>
  );
});
