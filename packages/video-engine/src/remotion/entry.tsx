import type { ReelRenderPayload } from "@shorts/shared";
import { Composition, registerRoot } from "remotion";
import { ShortsTemplate } from "./Root";

function Root() {
  const defaultProps: ReelRenderPayload = {
    title: "Shorts OS Reel",
    projectName: "Shorts OS",
    subtitleStyle: {
      primaryColor: "#e2e8f0",
      accentColor: "#38bdf8"
    },
    cta: "Try it now",
    outputMode: "reel",
    scenes: [
      { index: 0, text: "Your project ships better reels when the context is persistent.", durationInFrames: 150, layout: "cover", transition: "fade" },
      { index: 1, text: "Upload assets once. Let the system build hooks, scripts, and scenes.", durationInFrames: 150, layout: "split-left", transition: "slide-up" },
      { index: 2, text: "Render vertical content asynchronously and keep the workflow moving.", durationInFrames: 150, layout: "focus-card", transition: "zoom-in" }
    ]
  };

  return (
    <Composition
      id="ShortsTemplate"
      component={ShortsTemplate}
      durationInFrames={defaultProps.scenes.reduce((sum, scene) => sum + scene.durationInFrames, 0)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
    />
  );
}

registerRoot(Root);
