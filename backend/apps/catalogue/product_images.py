"""Wired 4x product-image set (main/infographic/lifestyle/angle).

Generated mapping: product_image_map.json (80 of 80 catalogue
products; p6 iPhone 15 Pro Max, p61 Ninebot KickScooter MAX G2 D
and p67 BRAVIA XR 65 A95L OLED correct sets generated 2026-12-25
after the image catalogue held different products for those slots).
Images live in the frontend
public/products/ folder and are served same-origin.
"""
import json
import re
from functools import lru_cache
from pathlib import Path

_MAP_PATH = Path(__file__).with_name('product_image_map.json')


def _normalise(name):
    return re.sub(r'[^a-z0-9]', '', str(name or '').lower())


@lru_cache(maxsize=1)
def _mapping():
    try:
        return json.loads(_MAP_PATH.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return {}


@lru_cache(maxsize=1)
def _by_name():
    return {_normalise(entry.get('name')): entry
            for entry in _mapping().values()}


def images_for(product_id=None, name=None):
    """Return the 4 wired image URLs for a product, or [].

    Lookup by stable product id first, then exact normalised name.
    Held/mismatched products return [] — never a near-match image.
    """
    entry = None
    if product_id is not None:
        entry = _mapping().get(str(product_id))
    if entry is None and name:
        entry = _by_name().get(_normalise(name))
    if not entry:
        return []
    return list(entry.get('images') or [])
