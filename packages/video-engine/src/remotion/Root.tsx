import type { ReelRenderPayload } from "@shorts/shared";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

function splitCaption(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const breakpoint = Math.max(3, Math.ceil(words.length * 0.38));

  return {
    lead: words.slice(0, breakpoint).join(" "),
    tail: words.slice(breakpoint).join(" ")
  };
}

function AnimatedCaption({
  eyebrow,
  text,
  accentColor,
  variant,
  transition
}: {
  eyebrow?: string;
  text: string;
  accentColor: string;
  variant?: "stack" | "quote" | "banner";
  transition?: "fade" | "slide-up" | "zoom-in";
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = Math.min(1, frame / (fps * 0.28));
  const translateY = transition === "slide-up" ? interpolate(frame, [0, fps * 0.4], [60, 0], { extrapolateRight: "clamp" }) : 0;
  const scale = transition === "zoom-in" ? interpolate(frame, [0, fps * 0.4], [0.9, 1], { extrapolateRight: "clamp" }) : 1;
  const width = variant === "banner" ? "100%" : variant === "quote" ? "78%" : "88%";
  const { lead, tail } = splitCaption(text);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 112,
        left: 48,
        right: 48,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        display: "flex",
        justifyContent: variant === "quote" ? "center" : "flex-start"
      }}
    >
      <div
        style={{
          width,
          display: "inline-flex",
          flexDirection: "column",
          gap: 12,
          backgroundColor: variant === "banner" ? "rgba(4, 10, 20, 0.92)" : "rgba(4, 10, 20, 0.76)",
          border: `1px solid ${accentColor}66`,
          color: "white",
          fontSize: variant === "banner" ? 40 : 42,
          lineHeight: 1.08,
          padding: variant === "banner" ? "18px 24px 20px" : "20px 24px 22px",
          borderRadius: variant === "banner" ? 30 : 26,
          fontWeight: 700,
          boxShadow: "0 24px 60px rgba(0,0,0,0.32)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 34, height: 4, borderRadius: 999, backgroundColor: accentColor }} />
          <div
            style={{
              fontSize: 18,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "rgba(226,232,240,0.82)",
              fontWeight: 600
            }}
          >
            {eyebrow ?? "Scene"}
          </div>
        </div>
        <div>
          <span style={{ color: "white" }}>{lead}</span>
          {tail ? <span style={{ color: accentColor }}> {tail}</span> : null}
        </div>
      </div>
    </div>
  );
}

function SceneVisual({
  scene
}: {
  scene: ReelRenderPayload["scenes"][number];
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const springScale = spring({ fps, frame, config: { damping: 14, stiffness: 80 } });
  const panX = scene.motion === "push" ? interpolate(frame, [0, 120], [0, -42], { extrapolateRight: "clamp" }) : 0;
  const panY = scene.motion === "drift" ? interpolate(frame, [0, 120], [0, -28], { extrapolateRight: "clamp" }) : 0;
  const parallaxScale = scene.motion === "parallax" ? 1.08 : 1.04;
  const sharedStyle = {
    position: "absolute" as const,
    objectFit: "cover" as const
  };

  const media =
    scene.assetUrl && scene.assetType === "video" ? (
      <OffthreadVideo
        src={scene.assetUrl}
        muted
        style={{
          ...sharedStyle,
          inset: 0,
          width: "100%",
          height: "100%",
          transform: `translate(${panX}px, ${panY}px) scale(${1 + springScale * (parallaxScale - 1)})`,
          opacity: 0.92
        }}
      />
    ) : scene.assetUrl ? (
      <Img
        src={scene.assetUrl}
        style={{
          ...sharedStyle,
          inset: 0,
          width: "100%",
          height: "100%",
          transform: `translate(${panX}px, ${panY}px) scale(${1 + springScale * (parallaxScale - 1)})`,
          opacity: 0.9
        }}
      />
    ) : null;

  if (scene.layout === "split-left") {
    return (
      <>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #08111f, #111c31)" }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 18% 22%, ${scene.accentColor ?? "#38bdf8"}20, transparent 34%)` }} />
        <div style={{ position: "absolute", top: 120, bottom: 220, left: 48, width: 470, overflow: "hidden", borderRadius: 32 }}>
          {media}
        </div>
      </>
    );
  }

  if (scene.layout === "split-right") {
    return (
      <>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #08111f, #111c31)" }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 82% 24%, ${scene.accentColor ?? "#38bdf8"}20, transparent 34%)` }} />
        <div style={{ position: "absolute", top: 120, bottom: 220, right: 48, width: 470, overflow: "hidden", borderRadius: 32 }}>
          {media}
        </div>
      </>
    );
  }

  if (scene.layout === "focus-card") {
    return (
      <>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at top, rgba(56,189,248,0.12), transparent 38%), linear-gradient(180deg, #07111e, #0e182a)" }} />
        <div
          style={{
            position: "absolute",
            inset: 88,
            borderRadius: 42,
            overflow: "hidden",
            border: `1px solid ${scene.accentColor ?? "#38bdf8"}55`,
            boxShadow: "0 30px 80px rgba(0,0,0,0.28)"
          }}
        >
          {media}
        </div>
      </>
    );
  }

  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,17,31,1) 0%, rgba(14,24,42,1) 100%)" }} />
      {media}
    </>
  );
}

function SceneShell({
  scene,
  children
}: {
  scene: ReelRenderPayload["scenes"][number];
  children: React.ReactNode;
}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, Math.max(scene.durationInFrames - 12, 12), scene.durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity
      }}
    >
      {children}
    </div>
  );
}

export function ShortsTemplate(props: ReelRenderPayload) {
  const { scenes, subtitleStyle, title, cta, outputMode } = props;
  const totalFrames = scenes.reduce((sum, scene) => sum + scene.durationInFrames, 0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07111e", fontFamily: "Inter, sans-serif" }}>
      {scenes.map((scene, index) => (
        <Sequence
          key={index}
          from={scenes.slice(0, index).reduce((sum, item) => sum + item.durationInFrames, 0)}
          durationInFrames={scene.durationInFrames}
        >
          <AbsoluteFill>
            <SceneShell scene={scene}>
              <SceneVisual scene={scene} />
            </SceneShell>
            <div
              style={{
                position: "absolute",
                top: 42,
                left: 42,
                right: 42,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16
              }}
            >
              <div
                style={{
                  color: subtitleStyle.primaryColor,
                  fontSize: outputMode === "video" ? 22 : 26,
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  maxWidth: "78%"
                }}
              >
                {title}
              </div>
              <div
                style={{
                  minWidth: 96,
                  padding: "10px 14px",
                  borderRadius: 999,
                  backgroundColor: "rgba(4,10,20,0.7)",
                  border: `1px solid ${(scene.accentColor ?? subtitleStyle.accentColor)}55`,
                  color: "#e2e8f0",
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  textAlign: "center",
                  textTransform: "uppercase"
                }}
              >
                {index + 1}/{scenes.length}
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                top: 96,
                left: 42,
                width: 240,
                height: 4,
                borderRadius: 999,
                backgroundColor: "rgba(148,163,184,0.22)",
                overflow: "hidden"
              }}
            >
              <div
                style={{
                  width: `${((scenes.slice(0, index + 1).reduce((sum, item) => sum + item.durationInFrames, 0)) / totalFrames) * 100}%`,
                  height: "100%",
                  borderRadius: 999,
                  backgroundColor: scene.accentColor ?? subtitleStyle.accentColor
                }}
              />
            </div>
            <AnimatedCaption
              eyebrow={scene.eyebrow}
              text={scene.text}
              accentColor={scene.accentColor ?? subtitleStyle.accentColor}
              variant={scene.captionVariant}
              transition={scene.transition}
            />
            {index === scenes.length - 1 ? (
              <div
                style={{
                  position: "absolute",
                  bottom: 34,
                  left: 42,
                  right: 42,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 20
                }}
              >
                <div
                  style={{
                    color: "#e2e8f0",
                    fontSize: 28,
                    fontWeight: 500,
                    maxWidth: "76%"
                  }}
                >
                  {cta}
                </div>
                <div
                  style={{
                    padding: "14px 18px",
                    borderRadius: 22,
                    backgroundColor: `${scene.accentColor ?? subtitleStyle.accentColor}22`,
                    border: `1px solid ${scene.accentColor ?? subtitleStyle.accentColor}66`,
                    color: "#f8fafc",
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase"
                  }}
                >
                  Watch now
                </div>
              </div>
            ) : null}
          </AbsoluteFill>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
