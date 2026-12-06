# 3D brain model sources: comparison

> Researched December 2026. Licenses and availability can change, so re-check the source pages before downloading.

## What we need (from `docs/spec.md`)

- Anatomically accurate, from a real scientific source (not an artist's guess)
- Separate meshes for all 9 v1 structures: 4 lobes, cerebellum, brainstem, thalamus, hippocampus, amygdala
- A license that allows publishing on a public website, ideally attribution-only
- A format that is easy to use on the web (ideally `.glb`)

## Candidates

| | HRA brain (Allen-based) | Z-Anatomy | BodyParts3D | Brain for Blender | SPL/NAC Brain Atlas |
|---|---|---|---|---|---|
| **Made by** | Human Reference Atlas (HuBMAP / NIH), from the Allen Human Reference Atlas 3D, 2020 | Z-Anatomy project (G. Kervyn, M. Zielinski) | Database Center for Life Science (Japan) | Anderson Winkler (brainder.org) | Brigham and Women's Hospital / MGH |
| **Based on** | Expert-drawn parcellation on an MRI template; reviewed by organ experts | Derived from BodyParts3D, refined for Blender | Anatomical 3D models labeled with standard anatomical terms | MRI scans of one real brain, processed with FreeSurfer | MRI of one healthy volunteer |
| **Structures** | 141 | Whole-body atlas; brain included | Whole body; brain included | Cortical regions (gyri) + subcortical bundle | 300+ |
| **Format** | `.glb` (ready for the web) | Blender file | `.obj` | `.obj`, `.ply`, others | Mostly volumes and label maps (needs conversion to meshes) |
| **License** | **CC BY 4.0** (attribution only) | CC BY-SA 4.0 (share-alike) | **CC BY 4.0** (since Feb 2025) | CC BY-SA 3.0 (share-alike) | 3D Slicer License, section B (unusual; needs careful reading) |
| **Latin names included** | No (English) | Yes | Partly | No | No |
| **Still maintained** | Yes | Seems inactive | Last data update 2013 | Old, stable | Old, stable |
| **Effort to use** | Low to medium | Medium | Medium to high | Medium | High |

## Notes

**HRA brain.** The best fit on paper: scientific origin (the Allen Institute's human brain atlas), expert-reviewed, already in `.glb`, and attribution-only. Caveats:
- Structures are at a fine level (gyri), so each **lobe will be a group of several meshes**. The spec's `meshIds` field already allows this.
- It was built from one brain hemisphere and **mirrored**, so the two sides are perfectly symmetric. That is fine for learning, but worth mentioning on the About page.
- The full list of the 141 structures still needs checking: we must confirm cerebellum, brainstem, thalamus, hippocampus and amygdala are separate meshes.

**Z-Anatomy.** Already organized for navigation, with Latin names, which fits our Latin-names decision. But share-alike means our modified model must also be CC BY-SA, and the project appears to be inactive.

**BodyParts3D.** The source that Z-Anatomy is built on. Its license changed to CC BY 4.0 in February 2025, which makes it a strong backup if the HRA brain is missing something.

**Brain for Blender.** A real brain from MRI, so the shape looks very realistic. Share-alike, though, and the meshes come uncolored, so they need more preparation.

**SPL/NAC Brain Atlas.** The most detailed option, but mostly volume data that would need converting into meshes, with an unusual license. Too much work for v1.

**Paid models (TurboSquid, CGTrader, etc.).** Often pretty, but their origin is unclear and their licenses limit redistribution. Not a fit for a "sober", open project.

## Recommendation

1. **Use the HRA brain** as the v1 model.
2. **First technical task:** download it, open it in Blender (or a glTF viewer), and check that all 9 structures exist as separate meshes. Note the polygon count and file size.
3. If something is missing, **fill the gap from BodyParts3D** (also CC BY 4.0), or switch to Z-Anatomy and accept share-alike.

## Sources

- HRA brain on NIH 3D: https://3d.nih.gov/entries/20960
- HRA 3D reference library: https://humanatlas.io/3d-reference-library
- Allen Human Reference Atlas 3D, 2020: https://community.brain-map.org/t/allen-human-reference-atlas-3d-2020-new/405
- Z-Anatomy: https://github.com/Z-Anatomy/Models-of-human-anatomy
- BodyParts3D (license and README): https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html
- Brain for Blender: https://brainder.org/brain-for-blender
- SPL/NAC Brain Atlas: https://openanatomy.org/atlas-pages/atlas-spl-nac-brain.html
