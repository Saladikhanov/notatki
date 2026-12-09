"""One-off: make static TTF instances of the site fonts for the share card (satori cannot read WOFF2
or variable fonts). Run by hand; the output is committed. Needs: pip install fonttools brotli.

    python scripts/make-card-fonts.py
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

root = Path(__file__).resolve().parent.parent
src = root / "src/assets/fonts"
out = root / "src/assets/card-fonts"
out.mkdir(exist_ok=True)

# (family file prefix, weights)
jobs = [("source-sans-3", [600, 700]), ("jetbrains-mono", [400])]
for family, weights in jobs:
    for script in ("latin", "cyrillic"):
        for weight in weights:
            font = TTFont(src / f"{family}-{script}-wght-normal.woff2")
            static = instancer.instantiateVariableFont(font, {"wght": weight})
            static.flavor = None
            target = out / f"{family}-{script}-{weight}.ttf"
            static.save(target)
            print(target.name, target.stat().st_size)
