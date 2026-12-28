"""Turns each handwritten phrase into one outline per letter, so the page can write it. Run after changing a phrase."""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

PHRASES = ['tap me, or pull me back', 'go on, throw one', 'every one got in', 'tap or flick a screen', 'say hi', 'thanks for reading', 'shoot!', 'nice one!', 'ich liebe dich', 'come on in']
root = Path(__file__).resolve().parent.parent
font = TTFont(root / 'node_modules/@fontsource/caveat/files/caveat-latin-500-normal.woff2')
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
out = {}
for phrase in PHRASES:
    x, letters = 0, []
    for char in phrase:
        name = cmap[ord(char)]
        pen = SVGPathPen(glyphs, lambda n: str(round(n)))
        glyphs[name].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
        if pen.getCommands():
            letters.append(pen.getCommands())
        x += glyphs[name].width
    out[phrase] = {'width': x, 'letters': letters}
(root / 'src/data/letters.json').write_text(json.dumps(out, separators=(',', ':')))
