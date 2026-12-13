# Dynamic prompt — model-1 × necklace-03 (دم وال)
# Model: gemini-3-pro-image-preview via api.gapgpt.ir/v1/chat/completions
# Generated: 2026-12-09

## Measured references

MODEL-1 (520×785): low-key warm portrait, luminance median 44, mean 90; highlight cap
p99 ≈ 197 (gentle rolloff, nothing clipped); warm bias R−B ≈ +28; background light warm gray
RGB(190,185,180); soft diffused key from upper front, slightly camera-left.
Wardrobe: black crew-neck knit top — neck and collarbone skin visible only above the collar.

NECKLACE-03: a single fine gold chain with small round gold beads alternating with tiny white
pearl beads, and one small polished whale-tail pendant at center; product gold RGB(189,138,99),
sparkle p99 = 215, shot high-key on a pale lavender-white sweep.

CONFLICT: the chain arrives ~5 stops brighter than the portrait; white pearls will glow against
the black knit if un-graded; crew-neck wardrobe forces a skin-and-fabric split drape.

---

## Prompt (sent to model)

Edit Image 1 so the woman is wearing the exact necklace shown in Image 2. Keep the woman's identity, facial structure, skin tone, hair, pose, expression, black crew-neck top, and the light warm-gray background of Image 1 completely unchanged. Extract only the necklace from Image 2—a single fine gold chain with small round gold beads alternating with tiny white pearl beads, and one small polished whale-tail pendant at center—preserving true-to-life scale.

Re-grade the necklace to this photograph's exposure and palette, measured from Image 1: a soft, low-key warm editorial portrait whose brightest highlights reach only ~77% white with a gentle rolloff, a warm bias (red over blue by about +28), a light warm-gray seamless background, and one large diffused key light from the upper front angled slightly from camera-left. Reproduce the jewelry under that light: muted satin 18k yellow gold (roughly RGB 180/140/92), broad soft reflections, never bright white or glowing; the small pearl beads keep a soft satin off-white luster, never pure white, never blooming—especially where they cross the dark knit. Cap every metal and pearl highlight at the same soft level as her skin highlights; replace the product shot's hard sparkle with gentle satin sheen. The chain reads as one quiet, thin warm line.

Drape: the chain circles the base of her neck resting on bare skin just above the crew-neck collar; the whale-tail pendant hangs a few centimeters below, resting flat on the black knit below the collar seam, centered. The chain and pendant cast a soft, narrow contact shadow directly beneath them on skin and fabric, shadows falling slightly toward camera-right. The chain's outermost ends disappear naturally behind her hair at the sides of her neck—do not tuck them into the collar.

Realism constraints: integrate with restrained, low-intensity blending—soft light, no glow, no bloom, no halation, no lens flare, no added contrast, no added saturation, no HDR, no oversharpening, no plastic or cooked digital finish. Preserve the photo's original grain, gentle tone curve, warm color balance, and dynamic range; keep natural skin pores and fine texture intact around the neck. The rest of the frame stays pixel-identical. Shot on 85mm lens, f/2.8, natural editorial photography.

Output a square 1:1 image.
