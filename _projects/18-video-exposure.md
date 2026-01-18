---
layout: swiss-project
title: "🎥 Real-Time 4K Video Exposure Correction Pipeline"
description: "Extended WACV 2024 implementation for real-time 4K video exposure correction."
img: assets/img/projects/exposure_correction/exposure_correction.gif
importance: 9
category: "Computer Vision"
date: 2024-01-01
draft: false
tags: ['Python', 'PyTorch', 'OpenCV']
github: https://github.com/SasikaA073/MSLTNet
redirect_link: https://github.com/SasikaA073/MSLTNet
year: 2024
---

*   Extended the official **WACV 2024** implementation of *"4K-Resolution Photo Exposure Correction"* (~8K params) from static image processing to a full **video inference pipeline**.
*   Engineered a **frame-buffering mechanism** to handle 4K input streams, optimizing GPU VRAM usage.
*   Implemented frame-wise inference logic to enable rapid exposure correction on video data.
