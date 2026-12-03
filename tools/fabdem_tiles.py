#!/usr/bin/env python3
"""
Build FABDEM V1-2 elevation chunks for the hanetz explorer.

Each chunk covers 0.1 x 0.1 degree and holds 361 x 361 heights at FABDEM's own 1 arc-second grid
(point-registered, so neighbouring chunks share their edge row/column). Heights are encoded the
Terrarium way, the same encoding the explorer already reads from Mapzen:

    height_m = R * 256 + G + B / 256 - 32768

File name: {la10}_{lo10}.png where la10 = floor(lat * 10), lo10 = floor(lon * 10).
Row 0 is latitude (la10 + 1) / 10, row r is (la10 + 1) / 10 - r / 3600.
Column 0 is longitude lo10 / 10, column c is lo10 / 10 + c / 3600.

FABDEM "no data" (open sea) is written as 0 m. A chunk that is entirely "no data" is skipped,
so the explorer falls back to Mapzen there.

FABDEM V1-2 (Hawker, Neal et al., University of Bristol and Fathom) is licensed CC BY-NC-SA 4.0.
FABDEM is produced using Copernicus WorldDEM-30 (c) DLR e.V. The chunks made here are a derivative
and carry the same licence.

Usage:
    pip install numpy pillow tifffile imagecodecs
    python3 fabdem_tiles.py --out ./fabdem-chunks --lat 29 34 --lon 34 37
"""
import argparse, os, sys, urllib.request, functools
import numpy as np
from PIL import Image
import tifffile

BASE = 'https://huggingface.co/datasets/pavelzaitsau/fabdem-v12/resolve/main/tiles/'


def tile_name(lat, lon):
    ns = 'N' if lat >= 0 else 'S'
    ew = 'E' if lon >= 0 else 'W'
    return '%s%02d%s%03d' % (ns, abs(lat), ew, abs(lon))


def block_name(lat, lon):
    # 10-degree folder, e.g. N30E030-N40E040_FABDEM_V1-2
    la0 = (lat // 10) * 10
    lo0 = (lon // 10) * 10
    return '%s-%s_FABDEM_V1-2' % (tile_name(la0, lo0), tile_name(la0 + 10, lo0 + 10))


@functools.lru_cache(maxsize=6)
def load_tile(lat, lon, cache_dir):
    """Return a 3600 x 3600 float32 array for the 1-degree tile whose south-west corner is (lat, lon),
    or None if FABDEM has no such tile. Row 0 is latitude lat + 1, column 0 is longitude lon."""
    name = tile_name(lat, lon) + '_FABDEM_V1-2.tif'
    path = os.path.join(cache_dir, name)
    if not os.path.exists(path):
        url = BASE + block_name(lat, lon) + '/' + name
        try:
            print('download', url, flush=True)
            urllib.request.urlretrieve(url, path + '.part')
            os.replace(path + '.part', path)
        except Exception as e:
            print('  no tile (%s)' % e, flush=True)
            return None
    a = tifffile.imread(path).astype(np.float32)
    if a.shape != (3600, 3600):
        sys.exit('unexpected shape %s in %s' % (a.shape, name))
    a[a < -1000] = np.nan
    return a


def height_block(la10, lo10, cache_dir):
    """361 x 361 heights for the chunk (la10, lo10), gathered from up to four 1-degree tiles."""
    out = np.full((361, 361), np.nan, dtype=np.float32)
    top = (la10 + 1) / 10.0
    left = lo10 / 10.0
    for r in range(361):
        lat = top - r / 3600.0
        # global row index counted from the north edge of the 1-degree tile that holds this latitude
        g = round(lat * 3600)                      # arc-seconds north of the equator
        tlat = (g - 1) // 3600                     # tile south edge such that row 0 is tlat + 1
        row = (tlat + 1) * 3600 - g                # 0 .. 3599
        c0 = round(left * 3600)
        cols = c0 + np.arange(361)
        tlon = cols // 3600
        for tl in np.unique(tlon):
            m = tlon == tl
            t = load_tile(int(tlat), int(tl), cache_dir)
            if t is None:
                continue
            out[r, m] = t[row, cols[m] - tl * 3600]
    return out


def encode(h):
    v = np.where(np.isnan(h), 0.0, h).astype(np.float64) + 32768.0
    v = np.clip(v, 0, 65535.996)
    R = np.floor(v / 256.0)
    G = np.floor(v - R * 256.0)
    B = np.clip(np.round((v - np.floor(v)) * 256.0), 0, 255)
    return np.dstack([R, G, B]).astype(np.uint8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--cache', default='./fabdem-cache')
    ap.add_argument('--lat', nargs=2, type=int, default=[29, 34])
    ap.add_argument('--lon', nargs=2, type=int, default=[34, 37])
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    os.makedirs(a.cache, exist_ok=True)
    n = skipped = 0
    total = 0
    for la10 in range(a.lat[0] * 10, a.lat[1] * 10):
        for lo10 in range(a.lon[0] * 10, a.lon[1] * 10):
            h = height_block(la10, lo10, a.cache)
            if np.isnan(h).all():
                skipped += 1
                continue
            p = os.path.join(a.out, '%d_%d.png' % (la10, lo10))
            Image.fromarray(encode(h), 'RGB').save(p, optimize=True)
            n += 1
            total += os.path.getsize(p)
        print('row', la10, 'done:', n, 'chunks,', round(total / 1e6), 'MB', flush=True)
    print('written', n, 'chunks, skipped', skipped, 'empty, total', round(total / 1e6), 'MB')


if __name__ == '__main__':
    main()
