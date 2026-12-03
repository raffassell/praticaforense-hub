#!/usr/bin/env python3
"""
Scarica i 4 codici italiani in formato Markdown dal repository open-data
GitHub `lexifina/italy-law` (testi Normattiva Open Data) e genera i file
data/codici/cc.json, cpc.json, cp.json e cpp.json usati dal sito.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections import defaultdict
from datetime import date

REPO_URL = "https://github.com/lexifina/italy-law.git"
REPO_WEB = "https://github.com/lexifina/italy-law"

CODICI = {
    "cc": ("Codice Civile", "1942/262"),
    "cpc": ("Codice di Procedura Civile", "1940/1443"),
    "cp": ("Codice Penale", "1930/1398"),
    "cpp": ("Codice di Procedura Penale", "1988/447"),
}

LATINI = [
    "bis", "ter", "quater", "quinquies", "sexies", "septies", "octies",
    "novies", "nonies", "decies", "undecies", "duodecies", "terdecies",
    "quaterdecies", "quinquiesdecies", "sexiesdecies", "septiesdecies",
]


def pulisci(s):
    s = s.replace("((", "").replace("))", "")
    s = re.sub(r"[ \t\r\f\v]+", " ", s)
    s = re.sub(r" *\n *", "\n", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


def normalizza_num(raw):
    s = raw.strip().lower()
    s = re.sub(r"^art(icolo)?\.?\s*", "", s)
    s = s.rstrip(". :-—–")
    s = re.sub(r"\s+", "-", s)
    m = re.match(
        r"^0*(\d+)-?(" + "|".join(sorted(LATINI, key=len, reverse=True)) + r")?(?:[.\-](\d+))?$",
        s,
    )
    if m:
        out = m.group(1)
        if m.group(2):
            out += "-" + m.group(2)
        if m.group(3):
            out += "." + m.group(3)
        return out
    return re.sub(r"^0+(?=\d)", "", s)


def parse_md(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        text = f.read()

    # Rimuove eventuale frontmatter YAML (--- ... ---)
    if text.startswith("---"):
        parts = text.split("---", 2)
        if len(parts) == 3:
            text = parts[2]

    # Rimuove eventuale sezione finale di note/aggiornamenti
    text = re.split(r"\n(?:##+\s*(?:Note|Aggiornament[oi])|---\s*\n\s*(?:AGGIORNAMENTO|Note))", text, maxsplit=1, flags=re.I)[0]

    lines = [l.rstrip() for l in text.strip().splitlines()]
    num = ""
    rubrica = ""
    body_start = 0

    # Estrae numero articolo e rubrica dalla prima intestazione Markdown
    for i, line in enumerate(lines):
        s = line.strip()
        if not s:
            continue
        if s.startswith("#"):
            h = re.sub(r"^#+\s*", "", s).strip()
            m = re.match(r"^(?:Art(?:icolo)?\.?\s*)?([0-9]+(?:[\s\-][a-z]+)?(?:\.\d+)?)\.?\s*(?:[—–:\-]\s*(.*))?$", h, re.I)
            if m:
                num = normalizza_num(m.group(1))
                if m.group(2):
                    rubrica = m.group(2).strip()
                body_start = i + 1
                break
        break

    # Fallback sul nome del file (es. art-2043.md -> 2043)
    if not num:
        stem = os.path.splitext(os.path.basename(path))[0]
        num = normalizza_num(re.sub(r"^art[\-_]?", "", stem, flags=re.I))

    # Se la rubrica non era nel titolo, controlla la prima riga utile successiva
    rest = lines[body_start:]
    while rest and not rest[0].strip():
        rest.pop(0)

    if not rubrica and rest:
        first = rest[0].strip()
        if first.startswith("##") or (first.startswith("(") and first.endswith(")")) or (first.startswith("**") and first.endswith("**")) or (first.startswith("*") and first.endswith("*")):
            cand = re.sub(r"^#+\s*", "", first).strip("*_ ")
            if cand.startswith("(") and cand.endswith(")"):
                cand = cand[1:-1].strip()
            if len(cand) <= 220:
                rubrica = cand
                rest.pop(0)

    if rubrica.startswith("(") and rubrica.endswith(")"):
        rubrica = rubrica[1:-1].strip()

    body = "\n".join(rest)
    # Rimuove eventuale formattazione Markdown residua
    body = re.sub(r"\*\*(.*?)\*\*", r"\1", body)
    body = re.sub(r"(?<!\*)\*(?!\*)(.*?)(?<!\*)\*(?!\*)", r"\1", body)

    return num, pulisci(rubrica), pulisci(body)


def run_git(args, cwd=None):
    res = subprocess.run(
        ["git"] + args,
        cwd=cwd,
        capture_output=True,
        text=True,
        check=True,
    )
    return res.stdout


def trova_cartella_codice(all_files, token):
    # Raggruppa i file art-*.md per cartella del codice (unendo eventuali sottocartelle art-XXXX-YYYY)
    by_dir = defaultdict(list)
    for f in all_files:
        fl = f.lower()
        if token in fl and fl.endswith(".md") and "/art-" in fl:
            d = os.path.dirname(f)
            if re.fullmatch(r"art-\d+-\d+", os.path.basename(d), flags=re.I):
                d = os.path.dirname(d)
            by_dir[d].append(f)
    if not by_dir:
        return None, []
    best_dir = max(by_dir, key=lambda d: len(by_dir[d]))
    return best_dir, sorted(by_dir[best_dir])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", default="data/codici", help="cartella di output")
    ap.add_argument("--solo", help="es. cc,cp per scaricare solo alcuni codici")
    a = ap.parse_args()

    os.makedirs(a.dir, exist_ok=True)
    scelti = a.solo.split(",") if a.solo else list(CODICI)

    tmpdir = tempfile.mkdtemp(prefix="italy-law-")
    try:
        print(f"→ Lettura indice da {REPO_WEB}…", flush=True)
        run_git(["clone", "--depth", "1", "--filter=blob:none", "--no-checkout", REPO_URL, tmpdir])
        all_files = run_git(["ls-tree", "-r", "--name-only", "HEAD"], cwd=tmpdir).splitlines()

        mappa_cartelle = {}
        for key in scelti:
            nome, token = CODICI[key]
            cartella, files = trova_cartella_codice(all_files, token)
            if cartella and len(files) >= 200:
                mappa_cartelle[key] = (nome, cartella, files)
                print(f"  · {nome}: trovati {len(files)} articoli in {cartella}", flush=True)
            else:
                print(f"  ✗ {nome}: cartella non trovata (token {token}, trovati {len(files)} file)", file=sys.stderr)

        if not mappa_cartelle:
            sys.exit(1)

        dirs_to_fetch = list({v[1] for v in mappa_cartelle.values()})
        print(f"→ Download delle {len(dirs_to_fetch)} cartelle dei codici…", flush=True)
        run_git(["sparse-checkout", "set"] + dirs_to_fetch, cwd=tmpdir)
        run_git(["checkout"], cwd=tmpdir)

        for key, (nome, cartella, files) in mappa_cartelle.items():
            articoli = {}
            for rel_path in files:
                full_path = os.path.join(tmpdir, rel_path)
                if not os.path.isfile(full_path):
                    continue
                num, rubrica, testo = parse_md(full_path)
                if num and num not in articoli:
                    articoli[num] = {"r": rubrica, "t": testo}

            out = {
                "meta": {
                    "codice": nome,
                    "fonte": f"{REPO_WEB}/tree/main/{cartella}",
                    "aggiornato": date.today().isoformat(),
                    "avvertenza": "Testo tratto da Normattiva Open Data (via lexifina/italy-law), senza carattere di ufficialità.",
                },
                "articoli": articoli,
            }
            dest = os.path.join(a.dir, f"{key}.json")
            with open(dest, "w", encoding="utf-8") as f:
                json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
            print(f"  ✓ {len(articoli)} articoli salvati in {dest}", flush=True)
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


if __name__ == "__main__":
    main()
