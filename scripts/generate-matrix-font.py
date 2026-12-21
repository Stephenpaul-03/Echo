"""Build Echo's original dot-matrix typeface; requires fontTools.
Run from the repository root with python scripts/generate-matrix-font.py.
"""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

# Each hexadecimal value is a 5-bit row (leftmost bit = leftmost dot).
PATTERNS = {
    "A": "0e11111f111111", "B": "1e11111e11111e", "C": "0f10101010100f",
    "D": "1e11111111111e", "E": "1f10101e10101f", "F": "1f10101e101010",
    "G": "0f10101711110f", "H": "1111111f111111", "I": "0e04040404040e",
    "J": "0702020212120c", "K": "11121418141211", "L": "1010101010101f",
    "M": "111b1515111111", "N": "11191915131311", "O": "0e11111111110e",
    "P": "1e11111e101010", "Q": "0e11111115120d", "R": "1e11111e141211",
    "S": "0f10100e01011e", "T": "1f040404040404", "U": "1111111111110e",
    "V": "11111111110a04", "W": "11111115151b11", "X": "11110a040a1111",
    "Y": "11110a04040404", "Z": "1f01020408101f",
    "0": "0e11131519110e", "1": "040c040404040e", "2": "0e11010204081f",
    "3": "1e01010601111e", "4": "02060a121f0202", "5": "1f101e0101110e",
    "6": "0608101e11110e", "7": "1f010204080808", "8": "0e11110e11110e",
    "9": "0e11110f01020c", " ": "00000000000000", ".": "00000000000004",
    ",": "00000000000408", "!": "04040404040004", "?": "0e110102040004",
    ":": "00040000040000", ";": "00040000040800", "-": "0000001f000000",
    "_": "0000000000001f", "+": "0004041f040400", "/": "01010204081010",
    "'": "04040800000000", '"': "0a0a1400000000", "&": "0c12140c15120d",
    "(": "02040808080402", ")": "08040202020408", "[": "0e08080808080e",
    "]": "0e02020202020e", "@": "0e11171717100f", "#": "0a0a1f0a1f0a0a",
    "%": "19190204081313", "*": "00150e1f0e1500", "=": "00001f001f0000",
    "…": "00000000000015", "•": "0000040e040000",
}
def dot(pen, x, y, r=43):
    # Four quadratic quarter-circles, with alternating implied points.
    pen.moveTo((x+r, y))
    pen.qCurveTo((x+r, y+r), (x, y+r))
    pen.qCurveTo((x-r, y+r), (x-r, y))
    pen.qCurveTo((x-r, y-r), (x, y-r))
    pen.qCurveTo((x+r, y-r), (x+r, y))
    pen.closePath()

def make_glyph(pattern):
    pen = TTGlyphPen(None)
    for row in range(7):
        bits = int(pattern[row*2:row*2+2], 16)
        for col in range(5):
            if bits & (1 << (4-col)):
                dot(pen, 72 + col*116, 770-row*116)
    return pen.glyph()

glyphs = {".notdef": make_glyph("1f11151511111f")}
metrics = {".notdef": (670, 29)}
cmap = {}
for char, pattern in PATTERNS.items():
    name = "uni%04X" % ord(char)
    glyphs[name] = make_glyph(pattern)
    metrics[name] = (350 if char == " " else 670, 0 if char == " " else glyphs[name].xMin if hasattr(glyphs[name], "xMin") else 29)
    cmap[ord(char)] = name
    if char.isupper() and char.isascii():
        cmap[ord(char.lower())] = name
for char in "–—":
    cmap[ord(char)] = cmap[ord("-")]
for char in "‘’":
    cmap[ord(char)] = cmap[ord("'")]
for char in "“”":
    cmap[ord(char)] = cmap[ord('"')]
font = FontBuilder(1000, isTTF=True)
font.setupGlyphOrder(list(glyphs))
font.setupCharacterMap(cmap)
font.setupGlyf(glyphs)
# Use the actual bounds as the left side bearing, including punctuation.
font.setupHorizontalMetrics({name: (metrics[name][0], glyph.xMin if glyph.numberOfContours else 0) for name, glyph in glyphs.items()})
font.setupHorizontalHeader(ascent=900, descent=-100)
font.setupNameTable({"familyName": "Echo Matrix", "styleName": "Regular", "uniqueFontIdentifier": "Echo Matrix Regular 1.0", "fullName": "Echo Matrix Regular", "psName": "EchoMatrix-Regular", "version": "Version 1.0", "copyright": "Copyright 2026 Echo Reborn contributors"})
font.setupOS2(sTypoAscender=900, sTypoDescender=-100, usWinAscent=900, usWinDescent=100, sTypoLineGap=0, usWeightClass=400)
font.setupPost()
font.setupMaxp()
font.font.recalcTimestamp = False
font.font["head"].created = font.font["head"].modified = 3850000000
font.save(Path("assets/fonts/EchoMatrix-Regular.ttf"))
