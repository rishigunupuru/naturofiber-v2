"""Writes the logo SVG files. Geometry was measured from the approved artwork."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from logo import mark, lockup, SL, KE
out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'logo')
X = 'xmlns="http://www.w3.org/2000/svg"'
# mark only, cropped to the artwork
open(out + '/naturofiber-mark.svg', 'w').write(
    f'<svg {X} viewBox="208 183 1583 777" role="img" aria-label="NaturoFiber">{mark()}</svg>')
# mark with the name, laid out as in the approved lockup
p, end = lockup(203.5, 777, 320, 0, -2.4)
open(out + '/naturofiber-logo.svg', 'w').write(
    f'<svg {X} viewBox="120 104 1760 293" role="img" aria-label="NaturoFiber">'
    f'<g transform="translate(46 38.8) scale(.3704)">{mark()}</g><path fill="{SL}" d="{p}"/></svg>')
# browser-tab icon: the letters with a plain bar, because the stripes vanish at 16 px
open(out + '/favicon.svg', 'w').write(
    f'<svg {X} viewBox="620 61 1020 1020"><rect x="620" y="61" width="1020" height="1020" rx="150" fill="#fff"/>'
    f'<path fill="{KE}" d="M620 438h69v262h-69zM1310 438h330v262h-330v-25h114a40 40 0 0 0 40-40V504a40 40 0 0 0-40-40h-114z"/>'
    f'<path fill="{SL}" d="M729 203h162l247 484V203h394v131h-263v170h155v131h-155v305h-164L860 460v480H729z"/></svg>')
