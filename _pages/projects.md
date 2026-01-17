---
layout: page
title: Projects
permalink: /projects/
description: 
nav: true
nav_order: 3
display_categories: ["Research", "Data + Machine Learning", "Computer Vision", "Robotics & AR", "Robotics & Autonomous Systems", "Hardware", "Web Development", "Telecommunication"] # "Ongoing", 
horizontal: false
---

<style>
/* Project Cards Styling - Matching t-SNE Visualizer Design */

.project-card {
    background: var(--global-card-bg-color);
    border: 1px solid var(--global-divider-color);
    border-radius: 8px;
    padding: 0;
    width: 100%;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    display: flex;
    align-items: stretch;
    margin-bottom: 1.5rem;
}

.project-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    border-color: var(--global-theme-color);
}

.project-preview {
    width: 280px;
    min-width: 280px;
    overflow: hidden;
    background: var(--global-card-bg-color);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
}

.project-image {
    width: 100%;
    height: auto;
    max-height: 200px;
    object-fit: contain;
    transition: transform 0.3s ease;
    border-radius: 4px;
}

.project-card:hover .project-image {
    transform: scale(1.05);
}

.project-content {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.project-header {
    padding: 1.5rem 1.5rem 0.5rem 1.5rem;
}

.project-title {
    color: var(--global-text-color);
    font-size: 1.2rem;
    font-weight: 600;
    margin: 0;
    line-height: 1.3;
}

.project-description {
    color: var(--global-text-color-light);
    line-height: 1.6;
    padding: 0 1.5rem 1.5rem 1.5rem;
    flex: 1;
}

.project-description p {
    margin-bottom: 1rem;
    font-size: 0.95rem;
}

.project-tech {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 1rem;
    flex-wrap: wrap;
}

.project-tag {
    background: var(--global-theme-color);
    color: white;
    font-size: 0.8rem;
    padding: 0.25rem 0.5rem;
    border-radius: 12px;
    font-weight: 500;
}

.project-links {
    display: flex;
    gap: 1rem;
    align-items: center;
}

.project-link-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--global-theme-color);
    font-weight: 500;
    font-size: 0.9rem;
}

.project-link-item i {
    font-size: 0.8rem;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .project-card {
        flex-direction: column;
        margin-bottom: 1rem;
    }
    
    .project-preview {
        width: 100%;
        min-width: auto;
        height: 200px;
        padding: 1rem;
    }
    
    .project-image {
        max-height: 150px;
    }
    
    .project-header {
        padding: 1rem 1.5rem 0.5rem 1.5rem;
    }
    
    .project-description {
        padding: 0 1.5rem 1.5rem 1.5rem;
    }
    
    .project-title {
        font-size: 1.1rem;
    }
    
    .project-links {
        flex-wrap: wrap;
        gap: 0.75rem;
    }
}

/* Grid Layout Adjustments */
.projects .grid-item {
    width: 100%;
    margin-bottom: 0;
}

/* Ensure proper spacing in grid */
.projects .container {
    max-width: none;
}

.projects .row {
    justify-content: center;
}

.projects .grid-item a:hover,
.projects .card-item a:hover {
    text-decoration: none !important;
}
</style>

<!-- pages/projects.md -->
<div class="projects">

<!-- Create a category list for projects  -->


<h5>
{% for category in page.display_categories %}
  {% assign encoded_category = category | url_encode %}
  <a class="" id="{{ encoded_category }}" href="#{{ encoded_category }}">{{ category }}</a>
  {% if forloop.last == false %}&nbsp;&nbsp;•&nbsp;&nbsp;{% endif %}
{% endfor %}</h5>

<small>You know what they say - when you’re constantly building things, you don’t always have time to update everything here. These are the projects I’ve added from time to time at different points in my life. For the most recent work, please refer to the Selected Projects section in my CV and GitHub.</small><br>


{% if site.enable_project_categories and page.display_categories %}
  <!-- Display categorized projects -->
  {% for category in page.display_categories %}
  
  {% assign encoded_category = category | url_encode %}
  <a id="{{ encoded_category }}" href="#{{ encoded_category }}">
    <h2 class="category">{{ category }}</h2>
  </a>

  {% assign categorized_projects = site.projects | where: "category", category %}
  {% assign sorted_projects = categorized_projects | sort: "importance" %}
  <!-- Generate cards for each project -->
  {% if page.horizontal %}
  <div class="container">
    <div class="row row-cols-2">
    {% for project in sorted_projects %}
      {% include projects_horizontal.liquid %}
    {% endfor %}
    </div>
  </div>
  {% else %}
  <div class="grid">
    {% for project in sorted_projects %}
      {% include projects.liquid %}
    {% endfor %}
  </div>
  {% endif %}
  {% endfor %}

{% else %}

<!-- Display projects without categories -->

{% assign sorted_projects = site.projects | sort: "importance" %}

  <!-- Generate cards for each project -->

{% if page.horizontal %}

  <div class="container">
    <div class="row row-cols-2">
    {% for project in sorted_projects %}
      {% include projects_horizontal.liquid %}
    {% endfor %}
    </div>
  </div>
  {% else %}
  <div class="grid">
    {% for project in sorted_projects %}
      {% include projects.liquid %}
    {% endfor %}
  </div>
  {% endif %}
{% endif %}
</div>
