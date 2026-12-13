# Dynamic prompt — model-0 × necklace-03 (دم وال)
# Model: gemini-3-pro-image-preview via api.gapgpt.ir/v1/chat/completions
# Generated: 2026-12-09

## Measured references

MODEL-0 (520×785): bright high-key portrait, luminance median 194; fair skin RGB(214,166,146)
with highlights capping ~207; white knit clips at 255; cool-neutral background RGB(176,184,184),
warm bias R−B +17; soft even frontal key, slightly camera-left. Wardrobe: off-shoulder white
knit — neck, collarbones and upper chest bare.

NECKLACE-03: a single fine gold chain with small round gold beads alternating with tiny white
pearl beads, and one small polished whale-tail pendant at center; product gold RGB(189,138,99),
shot high-key on a pale lavender-white sweep (237,230,249).

CONFLICT: high-key product lighting gives the chain hard sparkle points and pure-white pearls
that will bloom against fair skin if un-graded.

---

## Prompt (sent to model)

Edit Image 1 so the woman is wearing the exact necklace shown in Image 2. Keep the woman's identity, facial structure, skin tone, hair, pose, expression, white off-shoulder knit sweater, the position of her hand, and the cool light-gray background of Image 1 completely unchanged. Extract only the necklace from Image 2—a single fine gold chain with small round gold beads alternating with tiny white pearl beads, and one small polished whale-tail pendant at center—preserving true-to-life scale.

Re-grade the necklace to this photograph's exposure and palette, measured from Image 1: a bright, airy portrait with fair skin whose highlights cap gently around 80% white, a slightly cool-neutral background, and one large soft frontal key light angled a touch from camera-left. Reproduce the gold under that light: muted satin 18k yellow gold (roughly RGB 185/142/98) with broad, soft, low-intensity reflections—never white-hot or glowing. The pearl beads keep a soft satin off-white luster with one small gentle highlight each, never pure white, never blooming. Cap every metal and pearl highlight at or just below her skin highlights.

Drape: the chain sits at princess length, circling the base of her neck and resting on skin just above her collarbones, with the whale-tail pendant centered between her collarbones, well above the sweater's neckline. The chain lies flat on her skin with a soft, narrow contact shadow directly beneath it, falling slightly toward camera-right. Her hand, fingers, and knit fabric remain untouched.

Realism constraints: integrate with restrained, low-intensity blending—soft light, no glow, no bloom, no halation, no lens flare, no added contrast, no added saturation, no HDR, no oversharpening, no plastic or cooked digital finish. Preserve the photo's original grain, tone curve, and dynamic range; keep natural skin pores and fine texture intact around the neck and chest. The rest of the frame stays pixel-identical. Shot on 85mm lens, f/2.8, natural editorial photography.

Output a square 1:1 image.
