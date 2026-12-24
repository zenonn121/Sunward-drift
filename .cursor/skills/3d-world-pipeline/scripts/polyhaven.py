#!/usr/bin/env python3
"""Poly Haven CC0 asset helper — public API, no key, no signup.

All Poly Haven assets are CC0 (public domain): free for commercial use,
no attribution required. API docs: https://polyhaven.com/our-api

Usage:
  polyhaven.py search <query> [--type textures|hdris|models] [--limit N]
  polyhaven.py files <asset_id>
  polyhaven.py download <asset_id> [--res 1k|2k|4k] [--map Diffuse] [--format jpg] [--out DIR]

Defaults are browser-game sized: 1k jpg. Never pull 8k/16k into a web bundle.
"""
import argparse
import json
import os
import sys
import urllib.request

API = "https://api.polyhaven.com"
UA = {"User-Agent": "zod-3d-world-pipeline/1.0 (personal game dev)"}


def get_json(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def cmd_search(args):
    data = get_json(f"{API}/assets?t={args.type}")
    q = args.query.lower()
    hits = []
    for asset_id, meta in data.items():
        hay = " ".join([asset_id, meta.get("name", ""),
                        " ".join(meta.get("tags", [])),
                        " ".join(meta.get("categories", []))]).lower()
        if all(word in hay for word in q.split()):
            hits.append((asset_id, meta.get("name", "")))
    for asset_id, name in hits[: args.limit]:
        print(f"{asset_id}\t{name}")
    print(f"-- {len(hits)} match(es) in {args.type}, showing {min(len(hits), args.limit)}",
          file=sys.stderr)


def cmd_files(args):
    data = get_json(f"{API}/files/{args.asset_id}")
    for map_name, by_res in data.items():
        if isinstance(by_res, dict) and "url" in by_res:
            print(f"{map_name}\t{by_res['size'] / 1e6:.2f} MB\t{by_res['url']}")
            continue
        for res, by_fmt in by_res.items():
            for fmt, info in by_fmt.items():
                print(f"{map_name}\t{res}\t{fmt}\t{info['size'] / 1e6:.2f} MB\t{info['url']}")


def pick_file(data, res, map_name, fmt):
    # Textures: {Map: {res: {fmt: {url,size}}}}; HDRIs: {"hdri": {res: {fmt: ...}}}
    # Models: {"gltf": {res: {"gltf": {url, include:{...}}}} or similar nesting.
    node = data.get(map_name) or data.get("hdri") or data.get("gltf")
    if node is None:
        raise SystemExit(f"map '{map_name}' not found; available: {', '.join(data)}")
    if res not in node:
        raise SystemExit(f"resolution {res} not available; have: {', '.join(node)}")
    by_fmt = node[res]
    if fmt not in by_fmt:
        fmt = next(iter(by_fmt))
    return by_fmt[fmt]


def cmd_download(args):
    data = get_json(f"{API}/files/{args.asset_id}")
    info = pick_file(data, args.res, args.map, args.format)
    url, size = info["url"], info["size"]
    os.makedirs(args.out, exist_ok=True)
    dest = os.path.join(args.out, os.path.basename(url))
    print(f"{args.asset_id} {args.map} {args.res} -> {dest} ({size / 1e6:.2f} MB)")
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as f:
        while True:
            chunk = r.read(1 << 16)
            if not chunk:
                break
            f.write(chunk)
    print(f"saved {os.path.getsize(dest)} bytes: {dest}")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("search")
    s.add_argument("query")
    s.add_argument("--type", default="textures", choices=["textures", "hdris", "models"])
    s.add_argument("--limit", type=int, default=20)
    s.set_defaults(fn=cmd_search)

    f = sub.add_parser("files")
    f.add_argument("asset_id")
    f.set_defaults(fn=cmd_files)

    d = sub.add_parser("download")
    d.add_argument("asset_id")
    d.add_argument("--res", default="1k", choices=["1k", "2k", "4k", "8k", "16k"])
    d.add_argument("--map", default="Diffuse",
                   help="texture map (Diffuse/Roughness/nor_gl/...), 'hdri' for HDRIs")
    d.add_argument("--format", default="jpg")
    d.add_argument("--out", default=".")
    d.set_defaults(fn=cmd_download)

    args = p.parse_args()
    args.fn(args)


if __name__ == "__main__":
    main()
