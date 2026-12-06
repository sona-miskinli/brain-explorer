# Structure-to-mesh mapping

> `mapping.json` says which meshes of the 3D model make up each of the 9 v1 structures (task T1.1).
> Meshes that are in no structure are still drawn as part of the brain, but can't be hovered or clicked.
> `tests/mapping.test.ts` checks that every name exists in the model ([`mesh-list.md`](mesh-list.md)), that left and right match, and that no mesh is in two structures.

## The rule we followed

The model was made from the **Allen Human Reference Atlas** (Ding et al., 2016). That atlas has its own **ontology**: a family tree of brain parts that says, for example, that the *precentral gyrus* belongs to the *frontal lobe*. We used that tree, so the grouping comes from the same experts who drew the model, not from our own guesses.

- Source: Allen Institute structure graph 16, the ontology used by the adult atlas "Human, 34 years, Cortex – Mod. Brodmann" (atlas id 265297126, the Ding et al. 2016 atlas). Download: https://api.brain-map.org/api/v2/structure_graph_download/16.json (checked 2026-12-06).
- Every mesh name in the model matches a name in that tree.

Where the tree and the model disagree, or the tree doesn't decide, we made a choice and wrote it down below.

## What each structure is made of

Each line is one mesh per side; every structure uses the same meshes on the left (`_L`) and right (`_R`).

| Structure | Meshes (per side) |
|-----------|-------------------|
| **Frontal lobe** (15) | precentral gyrus · superior, middle frontal gyrus · inferior frontal gyrus, triangular and opercular parts · frontal operculum · gyrus rectus · medial, anterior intermediate, posterior intermediate, lateral orbital gyrus · lateral olfactory gyrus · paracentral lobule, front (rostral) part · paracingulate gyrus · rostral gyrus |
| **Parietal lobe** (7) | postcentral gyrus · superior parietal lobule (`supraparietal_lobule`) · supramarginal gyrus · angular gyrus · precuneus · paracentral lobule, back (caudal) part · parietal operculum |
| **Temporal lobe** (8) | superior, middle, inferior temporal gyrus · fusiform gyrus, temporal part · transverse temporal gyrus (Heschl's gyrus) · planum temporale · planum polare · temporal pole |
| **Occipital lobe** (6) | occipital pole · cuneus · lingual gyrus · fusiform gyrus, occipital part · superior, inferior occipital gyrus |
| **Cerebellum** (5) | vermis · paravermis · lateral hemisphere · deep cerebellar nuclei · white matter of hindbrain (see decision 3) |
| **Brainstem** (12) | *midbrain:* midbrain tegmentum, cerebral peduncle, substantia nigra, red nucleus, superior and inferior colliculus, pretectal region · *pons:* basilar part, pontine tegmentum · *medulla oblongata:* pyramid, tegmentum, inferior olive |
| **Thalamus** (16) | `thalamus` (the rest of the thalamus) · anterior nuclear complex · lateral dorsal · mediodorsal · reuniens · midline nuclear complex · lateral posterior · pulvinar · ventral anterior · ventral lateral · ventral posterior lateral and medial · lateral and medial geniculate · centromedian · parafascicular |
| **Hippocampus** (3) | head, body, tail |
| **Amygdala** (10) | `amygdaloid_complex` (the rest of the amygdala) · anterior amygdaloid area · central nuclear group · lateral nucleus · basolateral (basal) nucleus · basomedial (accessory basal) nucleus · anterior and posterior cortical nucleus · medial nucleus · amygdalohippocampal area |

New words: a **gyrus** (plural *gyri*) is one of the ridges on the brain's surface; a **lobule** is a small lobe-like region; a **nucleus** (in the brain) is a cluster of nerve cell bodies, not a cell nucleus.

## Decisions to check

1. **Insula and limbic lobe stay unclickable.** The Allen tree has **six** lobes, not four: it also has the *insular lobe* (insular gyri, hidden inside the lateral fissure) and the *limbic lobe* (cingulate gyrus, parahippocampal gyrus, cingulate isthmus, subcallosal gyrus, and others on the inner surface). v1 has only the classic four lobes, so these show as light gray. This is why the inner (medial) view has a large gray band above the corpus callosum.
2. **Three misplaced meshes stay out** (`frontal_pole`, `frontomarginal_gyrus`, `perirhinal_gyrus_rostral_part_of_FuGt`). The tree puts the first two in the frontal lobe and the third in the temporal lobe, but in the model they sit somewhere else (see `docs/research/hra-model-check.md`). Clicking the underside of the temporal lobe and getting "Frontal lobe" would be wrong, so they are not clickable. They are dark gray in the pictures.
3. **"White matter of hindbrain" counts as cerebellum.** The tree only says "hindbrain" (which includes cerebellum, pons and medulla). In the model, 92% of its points sit next to cerebellum meshes, 7% next to the cerebellar peduncles and 1% next to the brainstem, so it is the cerebellum's white matter.
4. **Cerebellar peduncles stay out.** These three pairs of fiber bundles connect the cerebellum and the brainstem; they belong to neither in the usual sense. (The tree files them as white matter of the midbrain and hindbrain.)
5. **Thalamus means the thalamus proper.** The Allen tree uses "thalamus" in a wide sense that also includes the *epithalamus* (habenula, pineal gland) and the *ventral thalamus* (zona incerta). Most textbooks mean only the large egg-shaped part (the "dorsal thalamus"), so only that is mapped. The subthalamic nucleus is also out (the tree files it under the subthalamus).
6. **Amygdala means the amygdaloid complex.** The bed nucleus of the stria terminalis is part of the "extended amygdala" in the tree, not the amygdala itself, so it is out.
7. **Hippocampus is its own structure.** The tree puts the hippocampus in the limbic lobe; the spec lists it on its own.
8. **Not mapped at all** (light gray, not clickable): white matter of the forebrain, corpus callosum and other fiber tracts, ventricles and other fluid spaces, basal ganglia (caudate, putamen, globus pallidus…), hypothalamus, olfactory parts, the optic chiasm.

## Pictures

Made by `npm run model:preview` (`scripts/render-mapping.ts`) from the original model and `mapping.json`.

Colors: **blue** frontal · **orange** parietal · **green** temporal · **red** occipital · **purple** cerebellum · **brown** brainstem · **yellow** thalamus · **cyan** hippocampus · **pink** amygdala · **light gray** not mapped · **dark gray** left out because misplaced.

| Left side, from the left | Left half, from the middle |
|---|---|
| ![lateral](../docs/research/mapping-preview/lateral.png) | ![medial](../docs/research/mapping-preview/medial.png) |
| **From above** (front at the top) | **From below** (front at the top; left half on the right) |
| ![superior](../docs/research/mapping-preview/superior.png) | ![inferior](../docs/research/mapping-preview/inferior.png) |

**Deep structures only** (left side, from the left: thalamus, hippocampus, amygdala, brainstem, cerebellum):

![deep structures](../docs/research/mapping-preview/deep-lateral.png)
