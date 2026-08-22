---
layout: swiss-project

title: "Interactive 4D (Dynamic) Point Cloud Retrieval System"
description: "A vector database and search system for retrieving 4D dynamic point clouds using natural language and multimodal queries, developed by Sasika Amarasinghe as part of the CL4D research project at 4D Vision UoM."
img: assets/img/projects/interactive_4d_point_cloud_retrieval.jpg
importance: 1

category: "Data + Machine Learning"
related_publications: false

date: 2026-07-14T23:01:26+05:30
draft: false
tags : ['4D Vision', 'CL4D', 'Dynamic Point Clouds', 'Vector Database', 'Python', 'AI', 'Sasika Amarasinghe']
github: 
project_page: https://4d-vision-uom.github.io/
arxiv: https://arxiv.org/abs/2608.18734

year: 2026
---

This project implements an **Interactive 4D (Dynamic) Point Cloud Retrieval System** designed to index and search spatio-temporal 3D representations (dynamic point clouds over time) using natural language commands. 

The system leverages the **[CL4D (Contrastive Language–4D Pretraining)](https://4d-vision-uom.github.io/)** model to encode dynamic point clouds and text queries into a shared embedding space, allowing users to query complex 3D human actions and physical interactions.

> 🌐 **Official Project Website & Research**: Explore the complete research paper, benchmarks, and dataset on the official project page:  
> 👉 [**4D Vision UoM — CL4D: Contrastive Language–4D Pretraining for Vision-Language Reasoning in Dynamic Scenes**](https://4d-vision-uom.github.io/)

---

## 📐 System Architecture

<div class="row">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="eager" path="assets/img/projects/interactive_4d_point_cloud_retrieval.jpg" title="Interactive 4D Point Cloud Retrieval System Overview" class="img-fluid rounded z-depth-1" %}
    </div>
</div>
<div class="caption">
    System architecture overview: Spatio-temporal sequences of action point clouds are encoded using the CL4D Encoder, stored in a Vector Database, and queried interactively via natural language commands mapped to text embeddings. Developed by Sasika Amarasinghe at University of Moratuwa.
</div>

## 🎬 Demonstration Video

Below is the demonstration of the interactive query processing and retrieval visualization interface:

<div >
<center>
<iframe width="560" height="315" src="https://www.youtube.com/embed/xnmf0HK2Gew?si=AW0CQfVwrT9yJsBC" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</center> 
</div>

<div class="caption">
    Interactive query retrieval visualization showing dynamic point cloud frames (e.g., drilling a hole) matched to a user command.
</div>
