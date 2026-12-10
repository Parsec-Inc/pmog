"""render.png (one row of 30 frames per item, on pure green) -> assets/<name>.png + .json in src/sprites.rs's format."""
import json, os, re, sys
from PIL import Image, ImageChops, ImageFilter

N, FRAMES, MS = 32, 30, 66
OUTLINE = (28, 8, 40, 255)
SOURCES = ('aura', 'gear', 'figures', 'prison')  # the import order in main.js


def key_out(f, outline=True):
    """Green -> transparent, with a 1px dark outline around what is left."""
    r, g, b = f.split()
    key = ImageChops.multiply(ImageChops.multiply(g.point(lambda v: 255 * (v > 200)), r.point(lambda v: 255 * (v < 80))), b.point(lambda v: 255 * (v < 80)))
    alpha = ImageChops.invert(key)
    frame = Image.new('RGBA', f.size)
    if outline:
        frame.paste(OUTLINE, (0, 0), alpha.filter(ImageFilter.MaxFilter(3)))
    frame.paste(f, (0, 0), alpha)
    return frame


def main(render, art, assets, preview):
    names = [m for s in SOURCES for m in re.findall(r"item\('([\w/]+)'", open(f'{art}/{s}.js').read())]
    im = Image.open(render).convert('RGB')
    assert im.size == (FRAMES * N, len(names) * N), f'render size {im.size} for {len(names)} items'
    os.makedirs(preview, exist_ok=True)
    sheets = [[] for _ in range(FRAMES)]
    for row, name in enumerate(names):
        frames = [key_out(im.crop((i * N, row * N, i * N + N, row * N + N))) for i in range(FRAMES)]
        assert all(f.getbbox() for f in frames), f'{name}: empty frame'
        assert len({f.tobytes() for f in frames}) >= 4, f'{name}: barely moves'
        strip = Image.new('RGBA', (N * FRAMES, N))
        for i, f in enumerate(frames):
            strip.paste(f, (i * N, 0))
            sheets[i].append(f)
        strip.save(f'{assets}/{name}.png')
        with open(f'{assets}/{name}.json', 'w') as j:
            json.dump({'frames': [{'frame': {'x': i * N, 'y': 0, 'w': N, 'h': N}, 'duration': MS} for i in range(FRAMES)]}, j, indent=1)

    from PIL import ImageDraw
    pages = [names[i:i + 25] for i in range(0, len(names), 25)]
    for p, page in enumerate(pages):
        out = []
        for i in range(FRAMES):
            s = Image.new('RGB', (5 * 160, 5 * 144), (18, 16, 24))
            d = ImageDraw.Draw(s)
            for n, name in enumerate(page):
                x, y = n % 5 * 160, n // 5 * 144
                big = sheets[i][p * 25 + n].resize((128, 128), Image.NEAREST)
                s.paste(big, (x + 16, y + 14), big)
                d.text((x + 4, y + 2), name.split('/')[-1], fill=(150, 150, 170))
            out.append(s)
        out[0].save(f'{preview}/page{p}.png')
        out[0].save(f'{preview}/page{p}.gif', save_all=True, append_images=out[1:], duration=MS, loop=0)
    print(len(names), 'sprites')


if __name__ == '__main__':
    main(*sys.argv[1:])
