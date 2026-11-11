# Unsave paper — isolated beta

`unsave-paper-atlas.png` and `unsave-paper-atlas-dark.png` replace the five independent strips and the separate
`crumpled-paper.png` photograph. That older image is no longer used by the effect.

This is an offline Blender 4.5 cloth simulation of one continuous printed sheet:
3,993 vertices, stiff structural constraints, bending, self-collision, and an
irregular inward collision cage. The sheet's UV coordinates keep the ink attached
as the material folds. A thin solidified edge, fine paper grain, area lighting,
and Cycles path tracing provide the folds and shadows. The same final mesh
tumbles in three dimensions during the fall. No AI image or external media is
used in this replacement.

The simulation is an art-directed approximation of crushed paper. It is not a
material-science model of permanent paper creases, nor a real-time simulation.

## Rebuild

From the project directory, using a temporary output directory and a local Blender
4.5 executable (Blender is an authoring tool, not a dependency of the app):

```text
node scripts/pack-unsave-paper.cjs <render-dir> --label-only
blender -b --factory-startup --threads 6 --python scripts/render-unsave-paper.py -- --output <render-dir> --simulate --preview
blender -b --factory-startup --threads 6 --python scripts/render-unsave-paper.py -- --output <render-dir> --render
node scripts/pack-unsave-paper.cjs <render-dir>
```

For the dark variant, generate the label with `--dark`, render with `--theme dark`,
and pack with `--dark`. Reuse the same `paper-physics.npz` in both render directories
to preserve the exact same approved geometry and motion. Both materials use the
existing app palette in `src/theme.ts`, a 20-point rounded outline and the native
banner's border. The packer calibrates flat fill and ink to those app colors while
preserving crease lighting. `--preview` packs eight rendered keyframes for review.

The atlas contains 108 transparent 512 × 192 pixel frames, in eight columns and
14 rows (4096 × 2688 pixels). At runtime each frame displays at 256 × 96 points.
Frames 0–59 crumple; 60–107 tumble. Keep those values aligned with
`src/components/UnsaveToast.tsx` if regenerating with different dimensions.

## Playback and boundaries

- One decoded image, one clipped viewport, and one Reanimated UI-thread clock.
  No JS timers, image swaps, layout changes, or React renders per animation frame.
- A live native banner enters immediately with the same 220 ms entrance and
  shared styles as `SaveToast`, independent of image loading. It stays visible
  while loading; only the crumple waits for decoding. A 70 ms blend into the
  aligned, themed sheet keeps the transition continuous.
- The paper layer unmounts after completion;
  cancellation on a new save unmounts it immediately.
- The drop follows constant acceleration in screen coordinates. Screen height
  determines its duration. The 3D tumble and mild lateral drift continue through
  the fall; there is no handoff to an unrelated ball image.
- Unsave storage and haptics happen immediately and do not depend on playback.
- Reduce Motion uses live, scalable confirmation text and a short fade. An image
  load error also falls back to text. Screen readers receive an announcement.
- To remove the experiment, remove the `UnsaveToast` mount from `FeedScreen`.
  Bookmark state and collection behavior are independent.

## Verification — October 12, 2026

Reviewed rendered intermediate shapes and stepped the actual app playback at
approximately 10% speed in Chrome. Observed two React commits (mount and
completion), continuous atlas advancement, fixed viewport layout, layer cleanup,
and cancellation when resaving. Browser checks passed at 320 × 568, 390 × 844,
and 768 × 1024, including Reduce Motion, with no browser runtime errors.
TypeScript and bookmark state checks passed. React Doctor remained at 78/100,
with no diagnostics in this component. The public Expo tunnel returned the iOS
manifest; the iOS bundle compiled and the served atlas matched the final asset.
Physical iPhone appearance and native frame pacing have not been observed.

Follow-up: verified immediate native confirmation with a deliberately stalled
image request. Save and unsave banners had equal computed fill, border, radius,
padding, height and text styles. The simulation positions and fold / fall timing
remain unchanged; light and dark surface renders now match the native banner.
Both themes passed playback, interruption, phone/tablet sizing and Reduce Motion
checks. The updated iOS bundle compiled, both served atlases matched the local
files, and the existing public Expo tunnel remained available.
React Doctor reported the same 10 existing diagnostics outside these components;
its scoring service was unavailable for the follow-up run.
