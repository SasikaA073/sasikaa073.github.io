---
layout: swiss-project
title: 🔮 Mapping Photography Portfolios by Visual Similarity With Machine Learning
description: I scraped the profile of @withluke and created these visualizations optimized to load around 2250 images. Click to see the live demo. 
img: assets/img/projects/tsne_web_viewer/t_sne.gif
importance: 1
category: Data + Machine Learning
related_publications: false
tags: [Machine Learning, Visualization, Three.js]
redirect_link: https://sasikaa073.github.io/web-tsne-viewer-m/
year: 2024-2025
---

The methods used were inspired by:

- **3D View** — [Google Arts Experiments TSNE Viewer](https://artsexperiments.withgoogle.com/tsne-viewer/)
- **Spherical View** — [IsoMatch: Creating Informative Grid Layouts](https://arxiv.org/abs/1505.02863)
- **Grid View** — [IsoMatch: Creating Informative Grid Layouts](https://arxiv.org/abs/1505.02863)

Prior to this, I built a Python implementation, which you can find here: [Grid-Layout-Image-Artwork](https://github.com/SasikaA073/Grid-Layout-Image-Artwork). This pipeline can be replicated for any image dataset (including any Instagram profile) to create a grid layout using PCA or non-linear dimensionality reduction methods such as t-SNE or UMAP.
