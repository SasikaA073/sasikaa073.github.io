content = File.read("_sass/_swiss.scss")

# Find the mangled block and replace it
content.gsub!(/    \@media \(min-width: 1024px\) \{\n        justify-content: flex-end; \/\/ Push logos to the right on desktop\n        width: auto;\n        flex: 1; \/\/ Take remaining space\n        gap: 2\.5rem; \/\/ Slightly more space on desktop\n    \}\n\n        filter: grayscale\(0\%\);\n        opacity: 1;\n    \}/, "    @media (min-width: 1024px) {\n        justify-content: flex-end; // Push logos to the right on desktop\n        width: auto;\n        flex: 1; // Take remaining space\n        gap: 2.5rem; // Slightly more space on desktop\n    }\n\n    &:hover {\n        filter: grayscale(0%);\n        opacity: 1;\n    }")

File.write("_sass/_swiss.scss", content)
