content = File.read("_sass/_swiss.scss")

# Fix for swiss-projects-grid
content.gsub!(/(\.swiss-projects-grid\s*\{\s*display: grid;\s*grid-template-columns: 1fr;\s*gap: 1\.5rem;\s*)(\@media \(min-width: 768px\) \{\s*grid-template-columns: repeat\(2, 1fr\);\s*\}\s*)(filter: grayscale\(100\%\);\s*opacity: 0\.7;\s*transition: all 0\.5s;\s*)/, "\\1\\3\\2")

# Fix for swiss-skills-grid
content.gsub!(/(\.swiss-skills-grid\s*\{\s*display: grid;\s*grid-template-columns: repeat\(2, 1fr\);\s*gap: 2rem;\s*)(\@media \(min-width: 640px\) \{\s*grid-template-columns: repeat\(3, 1fr\);\s*\}\s*\@media \(min-width: 768px\) \{\s*grid-template-columns: repeat\(4, 1fr\);\s*\}\s*)(filter: grayscale\(100\%\);\s*opacity: 0\.7;\s*transition: all 0\.5s;\s*)/, "\\1\\3\\2")

File.write("_sass/_swiss.scss", content)
