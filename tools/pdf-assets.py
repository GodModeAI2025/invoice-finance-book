"""Reproduce the inline PDF resources. Optional maintainer tool, Python 3.12 + fonttools 4.69.1.
Run with one directory containing Lato-Regular.ttf, Lato-Bold.ttf and OFL.txt from
https://github.com/google/fonts/tree/main/ofl/lato and sRGB-v2-magic.icc from
https://github.com/saucecontrol/Compact-ICC-Profiles/tree/master/profiles (CC0).
No resources are fetched by the application or this tool.
"""
from base64 import b64encode
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import json
import sys
import textwrap

from fontTools import subset
from fontTools.ttLib import TTFont


def source(name, digest):
    data = (Path(sys.argv[1]) / name).read_bytes()
    if sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected resource: {name}")
    return data


def chunks(data):
    return textwrap.wrap(b64encode(data).decode("ascii"), width=112, break_on_hyphens=False)


def face(style, digest):
    font = TTFont(BytesIO(source(f"Lato-{style}.ttf", digest)), recalcTimestamp=False)
    options = subset.Options()
    options.hinting = False
    options.layout_features = []
    options.name_IDs = [0, 5, 8, 9, 13, 14]
    chosen = subset.Subsetter(options)
    chosen.populate(unicodes=subset.parse_unicodes(
        "0020-007E,00A0-024F,0300-036F,0370-052F,1E00-1EFF,2000-206F,20A0-20BF,"
        "2113,2116,2122,2126,212B,2150-215E,2190-2199,2212,221E,2248,2260,2264,2265,25CF,2713"))
    chosen.subset(font)
    # A renamed, self-contained face. The source's reserved font name is not used.
    name = "BuchText-" + style
    for key, value in {1: "Buch Text", 2: style, 3: name + "-1", 4: "Buch Text " + style, 6: name}.items():
        font["name"].setName(value, key, 3, 1, 0x409)
    data = BytesIO()
    font.save(data)
    head = font["head"]
    def units(x):
        return round(x * 1000 / head.unitsPerEm)
    return dict(name=name, bbox=[units(getattr(head, x)) for x in ("xMin", "yMin", "xMax", "yMax")],
                ascent=units(font["hhea"].ascent), descent=units(font["hhea"].descent),
                cap=units(font["OS/2"].sCapHeight),
                glyphs=[[code, font.getGlyphID(g), units(font["hmtx"][g][0])]
                        for code, g in sorted(font.getBestCmap().items())], data=chunks(data.getvalue()))


license_text = source("OFL.txt", "74ba064d03f1f1c4a952da936c3eb71866c34404916734de3cae73b34357e59e")
assets = dict(regular=face("Regular", "d636e4683231f931eda222d588e944d082bfd3bdba02f928bee461c0f185b251"),
              bold=face("Bold", "8a0aace75d33794eece4b28187bfc1df0bbd2888b5d8a56e01788c8d65d16be1"),
              rgb=chunks(source("sRGB-v2-magic.icc", "af4efe28f6d311799865f325ba39184a2e978b113ca74124d60af7de22b105f4")))
start, end = "<!-- PDF resources -->", "<!-- End PDF resources -->"
index = Path(__file__).resolve().parents[1] / "index.html"
html = index.read_text()
payload = json.dumps(assets, separators=(",", ":")).replace('","', '",\n"').replace("],[", "],\n[")
license_body = "\n".join(line.rstrip() for line in license_text.decode().strip().splitlines())
block = f'''{start}
<script type="text/plain" id="pdfLicense">Derived fonts under SIL OFL 1.1. ICC profile by saucecontrol (CC0).
{license_body}
</script>
<script type="application/json" id="pdfAssets">
{payload}
</script>
{end}'''
if start in html:
    html = html[:html.index(start)] + block + html[html.index(end) + len(end):]
else:
    html = html.replace("</body>", block + "\n</body>")
index.write_text(html)
