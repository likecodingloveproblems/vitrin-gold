# Dynamic prompt — model-1 × necklace-01 (چهار لاین گوی و پولکی)
# Model: gemini-3-pro-image-preview via api.gapgpt.ir/v1/chat/completions
# Generated: 2026-12-09 (measurements reused from verified sunburst dynamic-v3 run)

## Measured references

(source analysis)

MODEL (model-1.jpg, 520×785)
- low-key warm portrait: luminance median 44, mean 90, highlight cap p99 ≈ 197 (no clipped whites)
- warm bias R−B ≈ +28; background light warm gray ≈ RGB(190,185,180)
- soft diffused key from upper front, slightly camera-left (vertical bias +61, horizontal +7)

NECKLACE (01-گردنبند-چهار-لاین-گوی-و-پولکی.webp, 1086×1448)
- high-key product shot on white sweep 244; gold mean RGB(182,145,95), sparkle p99 = 240
- 4 strands: beaded ball chain topmost, then 3 delicate mirror-link chains, stepped lengths

CONFLICT TO FIX
- necklace arrives ~5 stops brighter than the portrait; its hard speculars (240) exceed the
  portrait's white point (197) → must be re-graded down, sparkle → soft satin sheen
- crew-neck wardrobe: chain must lie ON the fabric, not tuck behind the neck

---

## Prompt (sent to model)

Edit Image 1 so the woman is wearing the exact gold necklace shown in Image 2. Keep the woman's identity, facial structure, skin tone, hair, pose, expression, black crew-neck top, and the light warm-gray background of Image 1 completely unchanged. Extract only the necklace from Image 2—the four layered strands: a top strand of small round gold beads with one larger twisted center bead, and three delicate flat mirror-link chains stepping down in length—preserving true-to-life scale, and drape it around her neck following her collarbone.

Re-grade the necklace to this photograph's exposure and palette, measured from Image 1: it is a soft, low-key warm editorial portrait whose brightest highlights reach only ~77% white (a gentle rolloff, nothing clipped), with a warm bias (red over blue by about +28), a light warm-gray seamless background, and one large diffused key light from the upper front, angled slightly from camera-left. Reproduce the gold under that light: muted satin 18k yellow gold, mid-tone around a warm bronze (roughly RGB 178/140/92 in shadowed links), with broad, soft, low-intensity reflections—never bright white or glowing. Cap every metal highlight at the same soft level as her skin highlights; replace the product shot's hard sparkle points with gentle satin sheen. The three fine chains read as quiet, thin warm lines, not glittering.

Wardrobe-aware drape: the necklace lies flat ON the black crew-neck fabric, gently following the curve of the neckline and collarbone, each strand resting on the knit with a soft, narrow contact shadow directly beneath it, falling slightly toward camera-right. The bead strand sits highest near her throat; the three chain strands step down over the fabric. The outermost ends of the chains disappear naturally behind her hair at the sides of her neck—do not tuck them into the collar.

Realism constraints: integrate with restrained, low-intensity blending—soft light, no glow, no bloom, no halation, no lens flare, no radiating shine, no added contrast, no added saturation, no HDR, no oversharpening, no plastic or cooked digital finish. Preserve the photo's original grain, gentle tone curve, warm color balance, and dynamic range. Keep natural skin pores and fine texture around the neck intact; shadow logic must agree with the upper-front-left key: soft diffused shadows directly under each strand on the skin and fabric. The rest of the frame stays pixel-identical. Shot on 85mm lens, f/2.8, natural editorial photography.

Output a square 1:1 image.
