# Dynamic prompt — model-0 × necklace-01 (چهار لاین گوی و پولکی)
# Model: gemini-3-pro-image-preview via api.gapgpt.ir/v1/chat/completions
# Generated: 2026-12-09

## Measured references

MODEL-0 (520×785): bright high-key portrait, luminance median 194; fair skin RGB(214,166,146)
with highlights capping ~207; white knit sweater clips at 255; cool-neutral background
RGB(176,184,184), warm bias R−B +17; soft even frontal key, slightly camera-left.
Wardrobe: off-shoulder white knit — shoulders, collarbones and upper chest bare.

NECKLACE-01: four layered strands — top strand of small round gold beads with one larger
twisted center bead, then three delicate flat mirror-link chains stepping down; product
gold RGB(182,145,95) shot high-key on white sweep.

CONFLICT: product gold is saturated and bright; her fair skin and slightly cool-neutral
palette will make un-graded gold look pasted-on and neon.

---

## Prompt (sent to model)

Edit Image 1 so the woman is wearing the exact gold necklace shown in Image 2. Keep the woman's identity, facial structure, skin tone, hair, pose, expression, white off-shoulder knit sweater, the position of her hand, and the cool light-gray background of Image 1 completely unchanged. Extract only the necklace from Image 2—the four layered strands: a top strand of small round gold beads with one larger twisted center bead, and three delicate flat mirror-link chains stepping down in length—preserving true-to-life scale, and drape it across her bare collarbones and upper chest.

Re-grade the necklace to this photograph's exposure and palette, measured from Image 1: a bright, airy portrait with fair skin whose highlights cap gently around 80% white, a slightly cool-neutral background, and one large soft frontal key light angled a touch from camera-left. Reproduce the gold under that light: muted satin 18k yellow gold, mid-tones a step darker than her skin (roughly RGB 180/142/95), with broad, soft, low-intensity reflections—never white-hot or glowing. Cap every metal highlight at or just below her skin highlights; replace the product shot's hard sparkle points with gentle satin sheen. The three fine chains read as quiet, thin warm lines against skin.

Drape: the bead strand sits highest, circling the base of her neck; the three chain strands fan down over her bare chest in a shallow U, each ending above the sweater's neckline. Each strand rests directly on her skin with a soft, narrow contact shadow directly beneath it, shadows falling slightly toward camera-right. Her hand, fingers, and knit fabric remain untouched.

Realism constraints: integrate with restrained, low-intensity blending—soft light, no glow, no bloom, no halation, no lens flare, no added contrast, no added saturation, no HDR, no oversharpening, no plastic or cooked digital finish. Preserve the photo's original grain, tone curve, and dynamic range; keep natural skin pores and fine texture intact around the neck and chest. The rest of the frame stays pixel-identical. Shot on 85mm lens, f/2.8, natural editorial photography.

Output a square 1:1 image.
