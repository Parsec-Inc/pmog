"""render.png (25x28 cells, 8 per row, on pure green) -> assets/avatar/<layer>.png."""
import re, sys
from PIL import Image
from export import key_out

W, H, COLS = 25, 28, 8
OUTLINED = ('face_', 'fruit_', 'hair_', 'acc_cap', 'acc_crown')


def main(render, art, assets):
    names = re.findall(r"^layer\('(\w+)'", open(f'{art}/avatar.js').read(), re.M)
    im = Image.open(render).convert('RGB')
    assert im.size == (COLS * W, -(-len(names) // COLS) * H), f'render size {im.size} for {len(names)} layers'
    for i, name in enumerate(names):
        x, y = i % COLS * W, i // COLS * H
        layer = key_out(im.crop((x, y, x + W, y + H)), name.startswith(OUTLINED))
        assert layer.getbbox(), f'{name}: empty'
        layer.save(f'{assets}/{name}.png')
    print(len(names), 'avatar layers')


main(*sys.argv[1:])
