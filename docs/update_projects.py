import os
import re
import yaml
import datetime

projects_dir = '/Users/sasika/my_projects/sasikaa073.github.io/_projects'

def update_front_matter(content):
    # Split front matter
    match = re.match(r'^---\n(.*?)\n---(.*)$', content, re.DOTALL)
    if not match:
        return content
    
    front_matter_raw = match.group(1)
    body = match.group(2)
    
    try:
        # We handle the front matter manually to preserve comments/order as much as possible is hard with pure yaml lib
        # But wait, yaml lib might reorder things.
        # Let's try to just find the date line and extract year, then append year line.
        
        # Check if year already exists
        if re.search(r'^year:', front_matter_raw, re.MULTILINE):
            print("Year already exists")
            return content
            
        # Extract date
        date_match = re.search(r'^date:\s*(.*)$', front_matter_raw, re.MULTILINE)
        if date_match:
            date_str = date_match.group(1).strip().replace('"', '').replace("'", "")
            # Try parsing date
            try:
                # Common formats: YYYY-MM-DD, YYYY-MM-DDTHH:MM:SS..., or just YYYY
                if 'T' in date_str:
                    date_obj = datetime.datetime.fromisoformat(date_str)
                    year = date_obj.year
                else:
                    # Simple check for leading 4 digits
                    year_match = re.match(r'^(\d{4})', date_str)
                    if year_match:
                        year = year_match.group(1)
                    else:
                        print(f"Could not parse date: {date_str}")
                        return content
            except Exception as e:
                 print(f"Error parsing date {date_str}: {e}")
                 # Fallback regex
                 year_match = re.search(r'(\d{4})', date_str)
                 if year_match:
                     year = year_match.group(1)
                 else:
                     return content
            
            # Insert year after title or at the end of front matter
            # Let's just append it to the end of front matter for simplicity
            new_front_matter = front_matter_raw + f"\nyear: {year}"
            return f"---\n{new_front_matter}\n---{body}"
            
        else:
            print("No date found")
            return content

    except Exception as e:
        print(f"Error processing: {e}")
        return content

for filename in os.listdir(projects_dir):
    if filename.endswith('.md'):
        filepath = os.path.join(projects_dir, filename)
        print(f"Processing {filename}...")
        with open(filepath, 'r') as f:
            content = f.read()
            
        new_content = update_front_matter(content)
        
        if new_content != content:
            with open(filepath, 'w') as f:
                f.write(new_content)
            print(f"Updated {filename}")
        else:
            print(f"No changes for {filename}")
