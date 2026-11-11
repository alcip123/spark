# Crumpled-paper animation asset

Generated with the built-in image generation tool, October 12, 2026.
Output: `crumpled-paper.png`, with transparent alpha.

Prompt:

Create one photorealistic crumpled white paper ball as a transparent PNG app animation sprite. Single irregular compact ball of ordinary white printer paper with many natural crushed folds, overlapping creases, tiny jagged edges, soft gray recessed shadows and bright matte white ridges. Similar to a real sheet squeezed in a hand, not a geometric low-poly ball, not a perfect sphere. Front three-quarter view with soft diffuse lighting from upper left; neutral white color with no green spill. Center entire object within square frame filling 85 percent, isolated transparent background, no ground, no cast ground shadow, no text, no hands, no other objects. This will display 72px wide in a mobile UI so folds must remain clear.

The implementation displays the sprite at 80 points. The compression and tumble are 2D transforms, not a simulated paper mesh. The beta remains isolated in `UnsaveToast.tsx` for replacement or removal.
