import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
export interface FrameCraftBrandTokens { brandName: string; palette: { background: string; surface: string; ink: string; muted: string; accent: string }; typography: { display: string; body: string; mono: string }; }
export const FrameCraftRemotionStarter: React.FC<{ headline: string; subline: string; tokens: FrameCraftBrandTokens }> = ({ headline, subline, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { stiffness: 220, damping: 26, mass: 1 } });
  const translateY = interpolate(entrance, [0, 1], [48, 0]);
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.palette.background, color: tokens.palette.ink, fontFamily: tokens.typography.display, justifyContent: 'center', alignItems: 'center', padding: 96 }}>
      <div style={{ transform: `translateY(${translateY}px)`, opacity, textAlign: 'center', maxWidth: 1280 }}>
        <div style={{ fontFamily: tokens.typography.mono, fontSize: 22, letterSpacing: '0.16em', color: tokens.palette.accent, marginBottom: 20, textTransform: 'uppercase' }}>{tokens.brandName}</div>
        <h1 style={{ fontSize: 96, lineHeight: 1.04, margin: 0, fontWeight: 700 }}>{headline}</h1>
        <p style={{ fontFamily: tokens.typography.body, fontSize: 32, color: tokens.palette.muted, marginTop: 28 }}>{subline}</p>
      </div>
    </AbsoluteFill>
  );
};
