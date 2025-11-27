import os 

filenames = os.listdir()

for i, name in enumerate(filenames):
    if os.path.isfile(name):
        ext = os.path.splitext(name)[1]
        if ext.lower() in ['.jpg','.jpeg', '.png']:
            new_name = f"{i}{ext}"
            os.rename(name, new_name)
            print(f"Renamed {name} to {new_name}") 