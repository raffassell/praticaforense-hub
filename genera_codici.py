#!/usr/bin/env python3
"""
Scarica da Normattiva il testo vigente dei 4 codici e crea i file
data/codici/cc.json, cpc.json, cp.json, cpp.json usati dal sito per
l'anteprima articolo (rubrica + testo).

Uso (lo fa da solo la GitHub Action .github/workflows/aggiorna-codici.yml):
    pip install normattiva2md
    python tools/genera_codici.py

Per provare il parser su un XML Akoma Ntoso già scaricato:
    python tools/genera_codici.py --xml file.xml --out prova.json

Formato di ogni JSON:
    { "meta": {...}, "articoli": { "2043": {"r": "rubrica", "t": "testo"}, ... } }
"""
import argparse
import json
import os
import re
import sys
import tempfile
import xml.etree.ElementTree as ET
from datetime import date

N2L = "https://www.normattiva.it/uri-res/N2Ls?"
# Per ogni codice più URN alternativi: si usa il primo che restituisce un testo completo.
CODICI = {
    "cc": ("Codice Civile", [
        N2L + "urn:nir:stato:regio.decreto:1942-03-16;262",
        N2L + "urn:nir:stato:regio.decreto:1942-03-16;262:2",
        N2L + "urn:nir:stato:codice.civile:1942-03-16;262"]),
    "cpc": ("Codice di Procedura Civile", [
        N2L + "urn:nir:stato:regio.decreto:1940-10-28;1443",
        N2L + "urn:nir:stato:regio.decreto:1940-10-28;1443:1",
        N2L + "urn:nir:stato:codice.procedura.civile:1940-10-28;1443"]),
    "cp": ("Codice Penale", [
        N2L + "urn:nir:stato:regio.decreto:1930-10-19;1398",
        N2L + "urn:nir:stato:regio.decreto:1930-10-19;1398:1",
        N2L + "urn:nir:stato:codice.penale:1930-10-19;1398"]),
    "cpp": ("Codice di Procedura Penale", [
        N2L + "urn:nir:stato:decreto.del.presidente.della.repubblica:1988-09-22;447",
        N2L + "urn:nir:stato:decreto.del.presidente.della.repubblica:1988-09-22;447:1",
        N2L + "urn:nir:stato:codice.procedura.penale:1988-09-22;447"]),
}

LATINI = ["bis", "ter", "quater", "quinquies", "sexies", "septies", "octies",
          "novies", "nonies", "decies", "undecies", "duodecies", "terdecies",
          "quaterdecies", "quinquiesdecies", "sexiesdecies", "septiesdecies"]

BLOCCHI = {"paragraph", "point", "list", "intro", "content", "wrapUp", "alinea",
           "subparagraph", "blockList", "item", "p", "table", "tr"}


def tag(el):
    return el.tag.rsplit("}", 1)[-1]


def pulisci(s):
    s = s.replace("((", "").replace("))", "")
    s = re.sub(r"[ \t\r\f\v]+", " ", s)
    s = re.sub(r" *\n *", "\n", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


def normalizza_num(raw):
    """'Art. 171-ter.' -> '171-ter' ; 'Art. 2043' -> '2043' ; 'Art. 473-bis.30' -> '473-bis.30'"""
    s = raw.strip().lower()
    s = re.sub(r"^art(icolo)?\.?\s*", "", s)
    s = s.rstrip(". ")
    s = re.sub(r"\s+", "-", s)
    m = re.match(r"^(\d+)-?(" + "|".join(sorted(LATINI, key=len, reverse=True)) + r")?(\.\d+)?$", s)
    if m:
        out = m.group(1)
        if m.group(2):
            out += "-" + m.group(2)
        if m.group(3):
            out += m.group(3)
        return out
    return s


def testo_articolo(article):
    righe = []
    corrente = []

    def chiudi():
        if corrente:
            t = "".join(corrente).strip()
            if t:
                righe.append(t)
            corrente.clear()

    def visita(el, top=False):
        t = tag(el)
        if t in ("num", "heading") and top:
            return
        if t in ("authorialNote", "noteRef", "eol"):
            if el.tail:
                corrente.append(el.tail)
            return
        if t in BLOCCHI:
            chiudi()
        if t == "num":
            corrente.append((el.text or "").strip() + " ")
        else:
            if el.text:
                corrente.append(el.text)
            for c in el:
                visita(c)
        if t in BLOCCHI:
            chiudi()
        if el.tail and not top:
            corrente.append(el.tail)

    for child in article:
        if tag(child) in ("num", "heading"):
            continue
        visita(child)
    chiudi()
    # unisce numeri di comma rimasti da soli sulla riga
    out = []
    for r in righe:
        if out and re.fullmatch(r"\d+(-[a-z]+)?\.?|[a-z]{1,3}\)", out[-1].strip()):
            out[-1] = out[-1].strip() + " " + r
        else:
            out.append(r)
    return pulisci("\n".join(out))


def parse_xml(path):
    tree = ET.parse(path)
    articoli = {}
    for el in tree.iter():
        if tag(el) != "article":
            continue
        num_el = next((c for c in el if tag(c) == "num"), None)
        if num_el is None:
            continue
        num = normalizza_num("".join(num_el.itertext()))
        if not num:
            continue
        head_el = next((c for c in el if tag(c) == "heading"), None)
        rubrica = pulisci("".join(head_el.itertext())) if head_el is not None else ""
        if rubrica.startswith("(") and rubrica.endswith(")"):
            rubrica = rubrica[1:-1].strip()
        testo = testo_articolo(el)
        # se lo stesso numero compare due volte (es. disposizioni di attuazione), tiene il primo
        if num not in articoli:
            articoli[num] = {"r": rubrica, "t": testo}
    return articoli


def scarica_xml(url, dest):
    from normattiva2md.normattiva_api import (
        extract_params_from_normattiva_url, download_akoma_ntoso,
        download_akoma_ntoso_via_opendata, download_akoma_ntoso_via_export)
    params, session = extract_params_from_normattiva_url(url, quiet=True)
    if params and download_akoma_ntoso(params, dest, session, quiet=True):
        return True
    ok, _, session = download_akoma_ntoso_via_opendata(url, dest, session=session, quiet=True)
    if not ok:
        ok, _, session = download_akoma_ntoso_via_export(url, dest, session=session, quiet=True)
    return ok


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--xml", help="parsa un XML locale invece di scaricare")
    ap.add_argument("--out", help="file JSON di output (con --xml)")
    ap.add_argument("--dir", default="data/codici", help="cartella di output")
    ap.add_argument("--solo", help="es. cc,cp per scaricare solo alcuni codici")
    a = ap.parse_args()

    if a.xml:
        art = parse_xml(a.xml)
        with open(a.out or "prova.json", "w", encoding="utf-8") as f:
            json.dump({"meta": {"fonte": a.xml}, "articoli": art}, f, ensure_ascii=False, indent=0)
        print(f"{len(art)} articoli estratti")
        return

    os.makedirs(a.dir, exist_ok=True)
    scelti = a.solo.split(",") if a.solo else list(CODICI)
    errori = 0
    for key in scelti:
        nome, urls = CODICI[key]
        print(f"→ {nome}: download da Normattiva…", flush=True)
        salvato = False
        for url in urls:
            fd, tmp = tempfile.mkstemp(suffix=".xml")
            os.close(fd)
            try:
                if not scarica_xml(url, tmp):
                    print(f"  · nessun XML da {url}")
                    continue
                art = parse_xml(tmp)
                if len(art) < 200:
                    print(f"  · solo {len(art)} articoli da {url}, provo il prossimo indirizzo")
                    continue
                out = {"meta": {"codice": nome, "fonte": url, "aggiornato": date.today().isoformat(),
                                "avvertenza": "Testo tratto da Normattiva, senza carattere di ufficialità."},
                       "articoli": art}
                with open(os.path.join(a.dir, f"{key}.json"), "w", encoding="utf-8") as f:
                    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
                print(f"  ✓ {len(art)} articoli salvati in {a.dir}/{key}.json")
                salvato = True
                break
            except Exception as e:  # un errore su un indirizzo non blocca gli altri
                print(f"  · errore con {url}: {e}")
            finally:
                os.remove(tmp)
        if not salvato:
            print(f"  ✗ {nome} non aggiornato", file=sys.stderr)
            errori += 1
    sys.exit(1 if errori == len(scelti) else 0)


if __name__ == "__main__":
    main()
