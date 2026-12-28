"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const SHADE_REFERENCES = [
  { name: "Rose Quartz", hex: "#F7CAC9" },
  { name: "Peach Fuzz", hex: "#FFBE98" },
  { name: "Living Coral", hex: "#FF6F61" },
  { name: "Classic Blue", hex: "#0F4C81" },
  { name: "Cerulean", hex: "#9BB7D4" },
  { name: "Moss Green", hex: "#8A9A5B" },
  { name: "Greenery", hex: "#88B04B" },
  { name: "Marigold", hex: "#FDAC53" },
  { name: "Burnt Sienna", hex: "#E97451" },
  { name: "Ultra Violet", hex: "#5F4B8B" },
  { name: "Lavender", hex: "#B4A7D6" },
  { name: "Sage", hex: "#A3A995" },
  { name: "Deep Teal", hex: "#005B5D" },
  { name: "Butter Yellow", hex: "#F2D675" },
  { name: "Warm Sand", hex: "#C9A982" },
  { name: "Ink", hex: "#242B35" },
];

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16));
}

function rgbToHex([r, g, b]) {
  return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function rgbToLab([r, g, b]) {
  const linear = [r, g, b].map((v) => {
    v /= 255;
    return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92;
  });
  const x = (linear[0] * 0.4124 + linear[1] * 0.3576 + linear[2] * 0.1805) / 0.95047;
  const y = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  const z = (linear[0] * 0.0193 + linear[1] * 0.1192 + linear[2] * 0.9505) / 1.08883;
  const f = (v) => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function deltaE76(a, b) {
  const x = rgbToLab(a), y = rgbToLab(b);
  return Math.sqrt(x.reduce((sum, value, i) => sum + (value - y[i]) ** 2, 0));
}

function nearestShade(hex) {
  const rgb = hexToRgb(hex);
  return SHADE_REFERENCES.map((shade) => ({
    ...shade,
    distance: deltaE76(rgb, hexToRgb(shade.hex)),
  })).sort((a, b) => a.distance - b.distance)[0];
}

function extractPalette(image) {
  const canvas = document.createElement("canvas");
  const size = 100;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const ratio = Math.min(size / image.width, size / image.height);
  const width = Math.max(1, Math.round(image.width * ratio));
  const height = Math.max(1, Math.round(image.height * ratio));
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const buckets = new Map();
  for (let i = 0; i < pixels.length; i += 16) {
    const r = Math.round(pixels[i] / 24) * 24;
    const g = Math.round(pixels[i + 1] / 24) * 24;
    const b = Math.round(pixels[i + 2] / 24) * 24;
    const key = [r, g, b].map((v) => Math.min(255, v)).join(",");
    const item = buckets.get(key) || { rgb: [r, g, b], count: 0 };
    item.count += 1;
    buckets.set(key, item);
  }
  return [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((item) => rgbToHex(item.rgb));
}

function makePalette(hex) {
  const [r, g, b] = hexToRgb(hex);
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const delta = max - min;
  let h = 0;
  if (delta) {
    if (max === r / 255) h = ((g - b) / 255 / delta) % 6;
    else if (max === g / 255) h = (b - r) / 255 / delta + 2;
    else h = (r - g) / 255 / delta + 4;
  }
  h = (h * 60 + 360) % 360;
  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return [0, 1, 2, 3, 4].map((step) => {
    const lightness = [0.24, 0.39, 0.54, 0.69, 0.84][step];
    const saturation = Math.max(0.16, Math.min(0.82, s * [0.78, 0.9, 1, 0.86, 0.7][step]));
    const c = (1 - Math.abs(2 * lightness - 1)) * saturation;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = lightness - c / 2;
    let rgb = [0, 0, 0];
    if (h < 60) rgb = [c, x, 0];
    else if (h < 120) rgb = [x, c, 0];
    else if (h < 180) rgb = [0, c, x];
    else if (h < 240) rgb = [0, x, c];
    else if (h < 300) rgb = [x, 0, c];
    else rgb = [c, 0, x];
    return rgbToHex(rgb.map((v) => (v + m) * 255));
  });
}

export default function Home() {
  const [imageUrl, setImageUrl] = useState("");
  const [imageName, setImageName] = useState("");
  const [colours, setColours] = useState([]);
  const [selected, setSelected] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState([]);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);

  const activeShade = useMemo(() => selected ? nearestShade(selected) : null, [selected]);
  const palette = useMemo(() => selected ? makePalette(selected) : [], [selected]);
  const ink = selected || "#B66E52";

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", ink);
    document.documentElement.style.setProperty("--accent-soft", ink + "22");
  }, [ink]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  function analyze(file) {
    if (!file || !file.type.startsWith("image/")) return;
    setBusy(true);
    setImageName(file.name || "Camera capture");
    const url = URL.createObjectURL(file);
    setImageUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return url;
    });
    const img = new Image();
    img.onload = () => {
      const found = extractPalette(img);
      setColours(found);
      setSelected(found[0] || "#B66E52");
      setBusy(false);
    };
    img.onerror = () => setBusy(false);
    img.src = url;
  }

  async function openCamera() {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not available in this browser. Try uploading a photograph instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setCameraError("Camera permission was blocked or no camera was found. You can still upload an image.");
    }
  }

  function closeCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) analyze(new File([blob], "swatch-camera-capture.jpg", { type: "image/jpeg" }));
      closeCamera();
    }, "image/jpeg", 0.92);
  }

  function saveSwatch() {
    if (!selected) return;
    setSaved((items) => items.includes(selected) ? items : [...items, selected]);
  }

  const pinterestUrl = selected
    ? "https://www.pinterest.com/search/pins/?q=" + encodeURIComponent(selected + " colour palette botanical Indian art interiors")
    : "https://www.pinterest.com/search/pins/?q=botanical+colour+palette";

  return (
    <main>
      <header className="topbar">
        <a className="wordmark" href="#" aria-label="Swatch by Clover home"><span className="mark">✳</span> swatch<span className="wordmark-light"> by clover</span></a>
        <nav><a href="#studio">The studio</a><a href="#method">Our method</a><a href="#saved">Your collection <span className="saved-count">{saved.length}</span></a></nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> A COLOUR DISCOVERY STUDIO</p>
          <h1>Find the feeling<br />in every <em>shade.</em></h1>
          <p className="hero-intro">A little colour, a little curiosity. Bring us a photograph and we’ll find the palette hiding in plain sight.</p>
          <a className="text-link" href="#studio">Explore the studio <span>↗</span></a>
        </div>
        <div className="hero-art" aria-label="Abstract botanical colour artwork">
          <div className="art-sun" />
          <div className="art-arch" />
          <div className="art-leaf leaf-one" /><div className="art-leaf leaf-two" /><div className="art-leaf leaf-three" />
          <div className="art-stem" />
          <span className="art-caption">PLATE 01 — COLOUR IN BLOOM</span>
        </div>
        <div className="hero-index">01 <span> / </span> 03</div>
      </section>

      <section className="studio section-wrap" id="studio">
        <div className="section-heading">
          <div><p className="eyebrow">01 — THE STUDIO</p><h2>Start with a <em>moment.</em></h2></div>
          <p className="section-note">A photograph of a place, a flower, a favourite corner. Anything with a colour story.</p>
        </div>

        <div className="workspace">
          <div className="upload-panel">
            {imageUrl ? (
              <div className="preview-wrap">
                <img src={imageUrl} alt="Your uploaded photograph" className="preview-image" />
                <button className="change-photo" onClick={() => fileRef.current?.click()}>Change photograph ↗</button>
              </div>
            ) : (
              <div className="upload-empty">
                <div className="upload-flower">✳</div>
                <p className="upload-title">Your next palette<br /><em>is waiting.</em></p>
                <p className="upload-sub">Drop a photograph here, or choose how you’d like to begin.</p>
                <div className="upload-actions">
                  <button className="button-primary" onClick={() => fileRef.current?.click()}>↑ Upload a photo</button>
                  <button className="button-secondary" onClick={openCamera}>◎ Use camera</button>
                </div>
                <span className="file-hint">JPG, PNG or WEBP · processed in your browser</span>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => analyze(e.target.files?.[0])} />
            {cameraError && <p className="inline-error">{cameraError}</p>}
            {cameraOpen && <div className="camera-modal">
              <div className="camera-box"><video ref={videoRef} autoPlay playsInline muted /><button className="camera-close" onClick={closeCamera}>×</button></div>
              <button className="button-primary" onClick={capturePhoto}>◎ Capture photograph</button>
            </div>}
          </div>

          <div className="results-panel">
            <div className="results-top"><p className="eyebrow">YOUR COLOUR STORY</p><span className="live-dot" /> <span className="live-label">{colours.length ? "PALETTE FOUND" : "AWAITING A PHOTO"}</span></div>
            {busy ? <div className="empty-results"><span className="loader">✳</span><p>Finding your colours…</p></div> : colours.length ? (
              <>
                <div className="swatch-list">
                  {colours.map((colour, index) => {
                    const shade = nearestShade(colour);
                    return <button className={"swatch-row " + (selected === colour ? "active" : "")} key={colour} onClick={() => setSelected(colour)}>
                      <span className="swatch-chip" style={{ background: colour }} />
                      <span className="swatch-info"><strong>{shade.name}</strong><small>{colour}</small></span>
                      <span className="swatch-index">0{index + 1}</span>
                    </button>;
                  })}
                </div>
                <p className="select-hint">Select a shade to explore its story ↓</p>
              </>
            ) : (
              <div className="empty-results"><div className="empty-ring">✳</div><p>Your extracted colours<br />will appear here.</p><span>Five shades, one little story.</span></div>
            )}
          </div>
        </div>
      </section>

      {selected && <section className="colour-story section-wrap" aria-live="polite">
        <div className="section-heading story-heading">
          <div><p className="eyebrow">02 — THE SHADE FILE</p><h2>A shade called <em>{activeShade.name}.</em></h2></div>
          <p className="section-note">Your selected colour, interpreted through a small library of familiar colour references.</p>
        </div>
        <div className="shade-feature">
          <div className="feature-colour" style={{ background: selected }}>
            <span className="feature-label">YOUR SELECTED COLOUR</span><span className="feature-hex">{selected}</span>
          </div>
          <div className="shade-details">
            <p className="eyebrow">CLOSEST REFERENCE</p>
            <h3>{activeShade.name}</h3>
            <p className="reference-code">{activeShade.hex}</p>
            <p className="shade-description">A considered point of reference from our illustrative shade library. Use it as inspiration, not as a certified colour specification.</p>
            <button className="button-primary" onClick={saveSwatch}>{saved.includes(selected) ? "✓ Saved to collection" : "＋ Save this shade"}</button>
          </div>
        </div>

        <div className="palette-block">
          <div className="palette-heading"><div><p className="eyebrow">THE PALETTE</p><h3>Five ways to <em>feel it.</em></h3></div><span>TONAL STUDY — 0{palette.length}</span></div>
          <div className="palette-strip">{palette.map((colour, i) => <button key={colour} onClick={() => setSelected(colour)} className="palette-colour" style={{ background: colour }} aria-label={"Select palette colour " + colour}><span>{colour}</span></button>)}</div>
        </div>

        <div className="inspiration-row">
          <div><p className="eyebrow">FOLLOW THE COLOUR</p><h3>Let the shade <em>take you somewhere.</em></h3><p>Explore visual references, interiors, botanical forms and art inspired by this colour.</p></div>
          <a className="button-secondary inspiration-button" href={pinterestUrl} target="_blank" rel="noreferrer">Find inspiration on Pinterest ↗</a>
        </div>
      </section>}

      <section className="method section-wrap" id="method">
        <div className="method-top"><p className="eyebrow">03 — A NOTE ON THE PROCESS</p><h2>Made for looking<br /><em>a little closer.</em></h2></div>
        <div className="method-grid">
          <article><span>01</span><h3>Bring a moment</h3><p>Upload a photograph or take one with your camera. Your image stays in your browser while we explore its colours.</p></article>
          <article><span>02</span><h3>Find the palette</h3><p>A lightweight pixel-sampling process groups similar tones and surfaces a handful of dominant colours.</p></article>
          <article><span>03</span><h3>Follow a feeling</h3><p>Choose a shade, explore a tonal palette and save the colours you want to return to.</p></article>
        </div>
        <p className="disclaimer">Colour note: this prototype uses a limited illustrative reference set and a basic CIE76 Lab distance comparison. It is not an official Pantone product, licensed Pantone matching service, or print-calibrated colour tool. Screen colour can vary by device.</p>
      </section>

      <section className="collection section-wrap" id="saved">
        <div className="section-heading"><div><p className="eyebrow">YOUR PERSONAL INDEX</p><h2>Collected <em>colours.</em></h2></div><p className="section-note">A small archive of shades you’ve saved during this visit.</p></div>
        {saved.length ? <div className="saved-grid">{saved.map((colour) => <button key={colour} className="saved-swatch" onClick={() => setSelected(colour)}><span style={{ background: colour }} /><strong>{nearestShade(colour).name}</strong><small>{colour}</small></button>)}</div> : <p className="collection-empty">Your collection is waiting for its first colour. Save a shade from the studio to begin.</p>}
      </section>

      <footer><a className="wordmark" href="#"><span className="mark">✳</span> swatch<span className="wordmark-light"> by clover</span></a><span>MADE WITH CURIOSITY · 2026</span><a href="#studio">BACK TO THE STUDIO ↑</a></footer>
    </main>
  );
}