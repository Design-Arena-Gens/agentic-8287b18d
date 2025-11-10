"use client";

import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import styles from "./page.module.css";
import { paletteFromPrompt } from "../lib/colors";
import { drawImageCover, drawWrappedText, ensureImage, roundedRectPath } from "../lib/canvas";

const THUMBNAIL_WIDTH = 1280;
const THUMBNAIL_HEIGHT = 720;

const defaultPrompt =
  "High-energy tech explainer with neon interface glow and dynamic depth";
const defaultHeadline = "10 Nanohanans Secrets";
const defaultSubheading = "Transform your thumbnails with cinematic micro-motions";

const promptIdeas = [
  "Cyberpunk productivity hustle with electric magenta lighting",
  "Cozy creator desk, warm tungsten glow, analog synth textures",
  "Bold cinematic look with teal & orange split lighting and sparks",
  "Moody noir vibe, volumetric light streaks, rainfall reflections"
];

function useSelfie() {
  const [selfie, setSelfie] = useState<string | undefined>();

  const onSelfieChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSelfie(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  return { selfie, onSelfieChange, setSelfie } as const;
}

export default function Page() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const { selfie, onSelfieChange } = useSelfie();
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [headline, setHeadline] = useState(defaultHeadline);
  const [supporting, setSupporting] = useState(defaultSubheading);
  const palette = useMemo(() => paletteFromPrompt(`${prompt} ${headline}`), [prompt, headline]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    canvas.width = THUMBNAIL_WIDTH;
    canvas.height = THUMBNAIL_HEIGHT;

    const render = async () => {
      setIsRendering(true);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, palette.primary);
      gradient.addColorStop(1, palette.secondary);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(36, 40, canvas.width - 72, canvas.height - 80);
      ctx.restore();

      const portraitSize = 420;
      const portraitX = 80;
      const portraitY = canvas.height / 2 - portraitSize / 2;

      if (selfie) {
        try {
          const image = await ensureImage(selfie);
          if (cancelled) return;
          ctx.save();
          roundedRectPath(ctx, portraitX, portraitY, portraitSize, portraitSize, 180);
          ctx.shadowColor = "rgba(0,0,0,0.45)";
          ctx.shadowBlur = 45;
          ctx.shadowOffsetY = 18;
          ctx.fillStyle = "rgba(0,0,0,0.45)";
          ctx.fill();
          ctx.clip();
          drawImageCover(ctx, image, portraitX, portraitY, portraitSize, portraitSize);
          ctx.restore();
        } catch (error) {
          console.error("Failed to load selfie", error);
        }
      } else {
        ctx.save();
        roundedRectPath(ctx, portraitX, portraitY, portraitSize, portraitSize, 180);
        ctx.clip();
        ctx.fillStyle = "rgba(255,255,255,0.04)";
        ctx.fillRect(portraitX, portraitY, portraitSize, portraitSize);
        ctx.restore();

        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        ctx.beginPath();
        ctx.arc(portraitX + portraitSize / 2, portraitY + 150, 80, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        roundedRectPath(
          ctx,
          portraitX + portraitSize / 2 - 65,
          portraitY + 250,
          130,
          110,
          45
        );
        ctx.fill();
        ctx.restore();
      }

      const textX = portraitX + portraitSize + 80;
      const headlineWidth = canvas.width - textX - 80;

      ctx.save();
      ctx.font = "bold 96px 'Inter', 'SF Pro Display', sans-serif";
      ctx.fillStyle = palette.textOnPrimary;
      ctx.textBaseline = "top";
      ctx.shadowColor = "rgba(0,0,0,0.3)";
      ctx.shadowBlur = 24;
      const nextY = drawWrappedText(ctx, headline.toUpperCase(), textX, portraitY, headlineWidth, 108);

      ctx.font = "600 40px 'Inter', 'SF Pro Display', sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      const supportingBottom = drawWrappedText(ctx, supporting, textX, nextY + 25, headlineWidth, 54);

      ctx.font = "500 32px 'Inter', 'SF Pro Display', sans-serif";
      ctx.fillStyle = palette.accent;
      const promptTag = `Powered by Nanohanans • ${prompt}`;
      ctx.fillText(promptTag, textX, supportingBottom + 25, headlineWidth);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 6;
      ctx.strokeRect(24, 28, canvas.width - 48, canvas.height - 56);
      ctx.restore();

      setIsRendering(false);
    };

    render();

    return () => {
      cancelled = true;
    };
  }, [palette, selfie, prompt, headline, supporting]);

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = `nanohanans-thumbnail-${Date.now()}.png`;
    anchor.click();
  }, []);

  const loadIdea = useCallback((idea: string) => {
    setPrompt(idea);
  }, []);

  return (
    <main>
      <section className={styles.hero}>
        <div className={styles.badge}>
          <Image src="/nanohanans-mark.svg" alt="Nanohanans" width={20} height={20} />
          Nanohanans Thumbnail Studio
        </div>
        <h1 style={{ fontSize: "2.75rem", margin: 0, lineHeight: 1.1 }}>
          Generate scroll-stopping thumbnails in one click
        </h1>
        <p className={styles.secondaryText}>
          Upload your selfie, describe the Nanohanans vibe you crave, and craft kinetic text layouts
          tuned for 16:9 hero imagery. Export production-ready PNGs instantly.
        </p>
      </section>

      <div className={styles.grid}>
        <div className={styles.panel}>
          <form className={styles.form}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="selfie">
                Creator Portrait
                <span className={styles.helper}>Drop a 1:1 selfie or hero headshot</span>
              </label>
              <label className={styles.dropzone}>
                <input
                  id="selfie"
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={onSelfieChange}
                />
                <Image src="/nanohanans-mark.svg" alt="Upload" width={36} height={36} />
                <span style={{ fontWeight: 600 }}>Tap to upload</span>
                <span className={styles.secondaryText}>PNG, JPG, HEIC up to 15MB</span>
              </label>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="prompt">
                Nanohanans Art Direction
                <span className={styles.helper}>Describe lighting, energy and visual texture</span>
              </label>
              <textarea
                id="prompt"
                className={styles.textarea}
                rows={3}
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
              />
              <div className={styles.demoSuggestions}>
                {promptIdeas.map((idea) => (
                  <button
                    type="button"
                    key={idea}
                    className={styles.demoChip}
                    onClick={() => loadIdea(idea)}
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="headline">
                Thumbnail Headline
                <span className={styles.helper}>Keep it loud and angular</span>
              </label>
              <input
                id="headline"
                className={styles.input}
                value={headline}
                onChange={(event) => setHeadline(event.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="supporting">
                Supporting Beat
                <span className={styles.helper}>What payoff should viewers expect?</span>
              </label>
              <input
                id="supporting"
                className={styles.input}
                value={supporting}
                onChange={(event) => setSupporting(event.target.value)}
              />
            </div>
          </form>
        </div>

        <div className={styles.panel}>
          <div style={{ display: "grid", gap: "1.25rem" }}>
            <div>
              <div className={styles.branding}>
                <Image src="/nanohanans-mark.svg" alt="Nanohanans icon" width={24} height={24} />
                Nanohanans Render Stack
              </div>
            </div>
            <div className={styles.preview}>
              <canvas ref={canvasRef} aria-label="Thumbnail preview" />
            </div>
            <div className={styles.actions}>
              <button className={styles.primaryButton} type="button" onClick={handleDownload}>
                Download PNG
              </button>
              <button
                className={styles.ghostButton}
                type="button"
                onClick={() => setHeadline((value) => value.toUpperCase())}
              >
                Amplify Headline
              </button>
            </div>
            <p className={styles.secondaryText}>
              {isRendering ? "Rendering Nanohanans energy..." : "1080p safe zone, ready for upload."}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
