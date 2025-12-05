---
layout: default
permalink: /blog/
title: Blog
nav: true 

nav_order: 1
pagination:
  enabled: true
  collection: posts
  permalink: /page/:num/
  per_page: 10
  sort_field: date
  sort_reverse: true
  trail:
    before: 1 # The number of links before the current page
    after: 3 # The number of links after the current page
---

<style>
/* Smooth fade-in animations for blog page */
.post {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeInUp 0.8s ease-out forwards;
  animation-delay: 0.1s;
}

/* Blog header section */
.header-bar {
  opacity: 0;
  transform: translateY(15px);
  animation: fadeInUp 0.6s ease-out forwards;
  animation-delay: 0.2s;
}

.header-bar h1 {
  opacity: 0;
  transform: translateY(10px);
  animation: fadeInUp 0.5s ease-out forwards;
  animation-delay: 0.3s;
}

.header-bar h2 {
  opacity: 0;
  transform: translateY(10px);
  animation: fadeInUp 0.5s ease-out forwards;
  animation-delay: 0.4s;
}

/* Tag and category list */
.tag-category-list {
  opacity: 0;
  transform: translateY(15px);
  animation: fadeInUp 0.6s ease-out forwards;
  animation-delay: 0.5s;
}

.tag-category-list li {
  opacity: 0;
  transform: translateY(10px);
  animation: fadeInUp 0.4s ease-out forwards;
}

.tag-category-list li:nth-child(1) { animation-delay: 0.6s; }
.tag-category-list li:nth-child(2) { animation-delay: 0.7s; }
.tag-category-list li:nth-child(3) { animation-delay: 0.8s; }
.tag-category-list li:nth-child(4) { animation-delay: 0.9s; }
.tag-category-list li:nth-child(n+5) { animation-delay: 1.0s; }

/* Featured posts section */
.featured-posts {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeInUp 0.6s ease-out forwards;
  animation-delay: 0.7s;
}

.featured-posts .card-item {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeInUp 0.5s ease-out forwards;
}

.featured-posts .card-item:nth-child(1) { animation-delay: 0.8s; }
.featured-posts .card-item:nth-child(2) { animation-delay: 0.9s; }
.featured-posts .card-item:nth-child(3) { animation-delay: 1.0s; }
.featured-posts .card-item:nth-child(4) { animation-delay: 1.1s; }
.featured-posts .card-item:nth-child(n+5) { animation-delay: 1.2s; }

/* Regular blog posts list */
.post-list {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeInUp 0.6s ease-out forwards;
  animation-delay: 1.0s;
}

.post-list li {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeInUp 0.5s ease-out forwards;
}

.post-list li:nth-child(1) { animation-delay: 1.2s; }
.post-list li:nth-child(2) { animation-delay: 1.3s; }
.post-list li:nth-child(3) { animation-delay: 1.4s; }
.post-list li:nth-child(4) { animation-delay: 1.5s; }
.post-list li:nth-child(5) { animation-delay: 1.6s; }
.post-list li:nth-child(n+6) { animation-delay: 1.7s; }

/* Blog post elements within each list item */
.post-list li h3 {
  opacity: 0;
  transform: translateY(10px);
  animation: fadeInUp 0.4s ease-out forwards;
}

.post-list li:nth-child(1) h3 { animation-delay: 1.3s; }
.post-list li:nth-child(2) h3 { animation-delay: 1.4s; }
.post-list li:nth-child(3) h3 { animation-delay: 1.5s; }
.post-list li:nth-child(4) h3 { animation-delay: 1.6s; }
.post-list li:nth-child(5) h3 { animation-delay: 1.7s; }
.post-list li:nth-child(n+6) h3 { animation-delay: 1.8s; }

.post-list li p {
  opacity: 0;
  transform: translateY(8px);
  animation: fadeInUp 0.3s ease-out forwards;
}

.post-list li:nth-child(1) p { animation-delay: 1.4s; }
.post-list li:nth-child(2) p { animation-delay: 1.5s; }
.post-list li:nth-child(3) p { animation-delay: 1.6s; }
.post-list li:nth-child(4) p { animation-delay: 1.7s; }
.post-list li:nth-child(5) p { animation-delay: 1.8s; }
.post-list li:nth-child(n+6) p { animation-delay: 1.9s; }

/* Blog post thumbnails */
.post-list .card-img {
  opacity: 0;
  transform: translateX(20px);
  animation: fadeInRight 0.5s ease-out forwards;
}

.post-list li:nth-child(1) .card-img { animation-delay: 1.5s; }
.post-list li:nth-child(2) .card-img { animation-delay: 1.6s; }
.post-list li:nth-child(3) .card-img { animation-delay: 1.7s; }
.post-list li:nth-child(4) .card-img { animation-delay: 1.8s; }
.post-list li:nth-child(5) .card-img { animation-delay: 1.9s; }
.post-list li:nth-child(n+6) .card-img { animation-delay: 2.0s; }

/* Pagination controls */
.pagination {
  opacity: 0;
  transform: translateY(15px);
  animation: fadeInUp 0.6s ease-out forwards;
  animation-delay: 2.0s;
}

/* Animation keyframes */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInRight {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Enhanced hover effects for animated elements */
.featured-posts .card-item .card:hover,
.post-list li:hover {
  transform: translateY(-5px);
  transition: transform 0.3s ease;
}

.featured-posts .card-item .card,
.post-list li {
  transition: transform 0.3s ease;
}
</style>

<div class="post">

{% assign blog_name_size = site.blog_name | size %}
{% assign blog_description_size = site.blog_description | size %}


{% if blog_name_size > 0 or blog_description_size > 0 %}

  <div class="header-bar">
    <h1>{{ site.blog_name }}</h1>
    <h3>{{ site.blog_description }}</h3>
      <p><small>
     This blog documents the mistakes, screw-ups, and little (some huge)  discoveries I make while coding and building things.
<br>
If any post includes my personal thoughts, it reflects my current perspective. These views and perceptions are subjected to change over time. I learn. I evolve. Isn’t that the fundamental nature of everything?
      </small></p>
  </div>
  {% endif %}




{% if site.display_tags or site.display_categories %}

  <div class="tag-category-list">
    <ul class="p-0 m-0">
      {% for tag in site.display_tags %}
        <li>
          <i class="fa-solid fa-hashtag fa-sm"></i> <a href="{{ tag | slugify | prepend: '/blog/tag/' | relative_url }}">{{ tag }}</a>
        </li>
        {% unless forloop.last %}
          <p>&bull;</p>
        {% endunless %}
      {% endfor %}
      {% if site.display_categories.size > 0 and site.display_tags.size > 0 %}
        <p>&bull;</p>
      {% endif %}
      {% for category in site.display_categories %}
        <li>
          <i class="fa-solid fa-tag fa-sm"></i> <a href="{{ category | slugify | prepend: '/blog/category/' | relative_url }}">{{ category }}</a>
        </li>
        {% unless forloop.last %}
          <p>&bull;</p>
        {% endunless %}
      {% endfor %}
    </ul>
  </div>
  {% endif %}

{% assign featured_posts = site.posts | where: "featured", "true" %}
{% if featured_posts.size > 0 %}
<br>

<div class="container featured-posts">
{% assign is_even = featured_posts.size | modulo: 2 %}
<div class="row row-cols-{% if featured_posts.size <= 2 or is_even == 0 %}2{% else %}3{% endif %}">
{% for post in featured_posts %}
<div class="card-item col">
<a href="{{ post.url | relative_url }}">
<div class="card hoverable">
<div class="row g-0">
<div class="col-md-12">
<div class="card-body">
<div class="float-right">
<i class="fa-solid fa-thumbtack fa-xs"></i>
</div>
<h3 class="card-title text-lowercase">{{ post.title }}</h3>
<p class="card-text">{{ post.description }}</p>

                    {% if post.external_source == blank %}
                      {% assign read_time = post.content | number_of_words | divided_by: 180 | plus: 1 %}
                    {% else %}
                      {% assign read_time = post.feed_content | strip_html | number_of_words | divided_by: 180 | plus: 1 %}
                    {% endif %}
                    {% assign year = post.date | date: "%Y" %}

                    <p class="post-meta">
                      {{ read_time }} min read &nbsp; &middot; &nbsp;
                      <a href="{{ year | prepend: '/blog/' | prepend: site.baseurl}}">
                        <i class="fa-solid fa-calendar fa-sm"></i> {{ year }} </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </a>
        </div>
      {% endfor %}
      </div>
    </div>
    <hr>

{% endif %}

  <ul class="post-list">

    {% if page.pagination.enabled %}
      {% assign postlist = paginator.posts %}
    {% else %}
      {% assign postlist = site.posts %}
    {% endif %}

    {% for post in postlist %}

    {% if post.external_source == blank %}
      {% assign read_time = post.content | number_of_words | divided_by: 180 | plus: 1 %}
    {% else %}
      {% assign read_time = post.feed_content | strip_html | number_of_words | divided_by: 180 | plus: 1 %}
    {% endif %}
    {% assign year = post.date | date: "%Y" %}
    {% assign tags = post.tags | join: "" %}
    {% assign categories = post.categories | join: "" %}

    <li>

{% if post.thumbnail %}

<div class="row">
          <div class="col-sm-9">
{% endif %}
        <h3>
        {% if post.redirect == blank %}
          <a class="post-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
        {% elsif post.redirect contains '://' %}
          <a class="post-title" href="{{ post.redirect }}" target="_blank">{{ post.title }}</a>
          <svg width="2rem" height="2rem" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 13.5v6H5v-12h6m3-3h6v6m0-6-9 9" class="icon_svg-stroke" stroke="#999" stroke-width="1.5" fill="none" fill-rule="evenodd" stroke-linecap="round" stroke-linejoin="round"></path>
          </svg>
        {% else %}
          <a class="post-title" href="{{ post.redirect | relative_url }}">{{ post.title }}</a>
        {% endif %}
      </h3>
      <p>{{ post.description }}</p>
      <p class="post-meta">
        {{ read_time }} min read &nbsp; &middot; &nbsp;
        {{ post.date | date: '%B %d, %Y' }}
        {% if post.external_source %}
        &nbsp; &middot; &nbsp; {{ post.external_source }}
        {% endif %}
      </p>
      <p class="post-tags">
        <a href="{{ year | prepend: '/blog/' | prepend: site.baseurl}}">
          <i class="fa-solid fa-calendar fa-sm"></i> {{ year }} </a>

          {% if tags != "" %}
          &nbsp; &middot; &nbsp;
            {% for tag in post.tags %}
            <a href="{{ tag | slugify | prepend: '/blog/tag/' | prepend: site.baseurl}}">
              <i class="fa-solid fa-hashtag fa-sm"></i> {{ tag }}</a> &nbsp;
              {% endfor %}
          {% endif %}

          {% if categories != "" %}
          &nbsp; &middot; &nbsp;
            {% for category in post.categories %}
            <a href="{{ category | slugify | prepend: '/blog/category/' | prepend: site.baseurl}}">
              <i class="fa-solid fa-tag fa-sm"></i> {{ category }}</a> &nbsp;
              {% endfor %}
          {% endif %}
    </p>

{% if post.thumbnail %}

</div>

  <div class="col-sm-3">
    <img class="card-img" src="{{post.thumbnail | relative_url}}" style="object-fit: cover; height: 90%" alt="image">
  </div>
</div>
{% endif %}
    </li>

    {% endfor %}

  </ul>

{% if page.pagination.enabled %}
{% include pagination.liquid %}
{% endif %}

</div>
