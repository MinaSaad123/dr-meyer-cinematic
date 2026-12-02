# Anatomical layers

aligned-skeleton.glb, arteries.glb (417 structures), veins.glb (226 structures), muscles.glb are unchanged web exports from:
https://github.com/SeemaBansal1/3d-human-body-anatomy/tree/main/web/public/models

Models: Z-Anatomy, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/), derived from BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan (https://creativecommons.org/licenses/by-sa/2.1/jp/).
Source: https://www.z-anatomy.com/ and https://dbarchive.biosciencedbc.jp/en/bodyparts3d/
Upstream web adaptations: simplification and Draco compression. The `*-fast.glb` files are local derivatives with each anatomical layer joined into one mesh and encoded with Meshopt for faster browser loading. Runtime adaptations: shared scale and center, red/blue vessel materials and scroll-controlled opacity/rotation. Adapted anatomical models remain CC BY-SA 4.0. No organs-layer assets are included.
Display is illustrative, not a diagnostic or surgical reference. Red and blue are conventional presentation colors.

Meshoptimizer decoder: Arseny Kapoulkine, MIT, https://github.com/zeux/meshoptimizer (license: `public/three/MESHOPT-LICENSE.md`).
Three.js GLTFLoader: three.js contributors, MIT, https://github.com/mrdoob/three.js
