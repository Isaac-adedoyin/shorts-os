import React from "react";
import { AbsoluteFill, Video, Img } from "remotion";

export interface SceneBackgroundProps {
  assetUrl?: string | null;
  assetType?: "video" | "image";
  motion?: "drift" | "push" | "parallax" | "static"; // Matches the payload styles
}

export const SceneBackground: React.FC<SceneBackgroundProps> = ({ 
  assetUrl, 
  assetType = "image", 
  motion 
}) => {
  // --- 1. FALLBACK STATE ---
  // If no asset was matched by the worker, gracefully degrade to a dark cinematic background.
  // This prevents Remotion from crashing during the render if a file goes missing.
  if (!assetUrl) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
        <div style={{
          width: "100%", 
          height: "100%", 
          background: "radial-gradient(circle, rgba(30,41,59,1) 0%, rgba(15,23,42,1) 100%)"
        }} />
      </AbsoluteFill>
    );
  }

  // --- 2. MEDIA STYLING ---
  // Opacity is slightly lowered to ensure the white caption text remains readable.
  const baseStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    opacity: 0.85,
  };

  // --- 3. RENDER PIPELINE ---
  // Because the worker prepended `file://` to local absolute paths, Remotion's 
  // underlying Chromium instance will bypass HTTP 206 limits and read directly from disk.
  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      {assetType === "video" ? (
        <Video 
          src={assetUrl} 
          style={baseStyle} 
          muted={true} // B-roll is always muted so TTS/Music can be heard
          loop={true}  // Prevents the video from freezing if the scene duration is longer than the clip
          onError={(e) => console.error(`[Remotion] Failed to load B-roll video: ${assetUrl}`, e)}
        />
      ) : (
        <Img 
          src={assetUrl} 
          style={baseStyle} 
          onError={(e) => console.error(`[Remotion] Failed to load B-roll image: ${assetUrl}`, e)}
        />
      )}
    </AbsoluteFill>
  );
};