"""Importa i cinque Excel di Il Praticante Medioevale (richiede openpyxl)."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re

from openpyxl import load_workbook

MATERIE = ("Civile", "Penale", "Amministrativo")


def testo(value):
    return "" if value is None else str(value).strip()


def leggi(path):
    storico = "23 anni" in path.name
    anno_file = None if storico else int(re.search(r"Avvocato (20\d\d)", path.name)[1])
    workbook = load_workbook(path, read_only=not storico, data_only=True)
    try:
        # I fogli per materia dei database annuali sono viste delle risposte.
        fogli = MATERIE if storico else [name for name in workbook.sheetnames if name.startswith("Risposte del modulo")]
        for nome in fogli:
            sheet = workbook[nome]
            rows = iter(sheet.iter_rows())
            headers = [cell.value for cell in next(rows)]
            for numero, row in enumerate(rows, start=2):
                fields = dict(zip(headers, row))
                def get(key):
                    cell = fields.get(key)
                    return testo(cell.value) if cell else ""

                traccia = get("Traccia")
                if not traccia:
                    continue
                materia = nome if storico else get('Materia del "Caso Pratico"') or get("Materia")
                if materia not in MATERIE:
                    raise ValueError(f"{path.name}, {nome}, riga {numero}: materia {materia!r}")
                anno = int(float(get("Sessione"))) if storico else anno_file
                item = dict(materia=materia, anno=anno, traccia=traccia, storico=storico, riga=numero, foglio=nome)
                for key, header in (
                    ("atto", "Tipologia di atto"), ("corte", "Corte d'Appello del Candidato"),
                    ("soluzione", "Commenti vari/Soluzioni/Suggerimenti"), ("domande", "Domande sulle altre materie")
                ):
                    if value := get(header):
                        item[key] = value
                if storico:
                    links = []
                    for key in ("Soluzione 1", "Soluzione 2"):
                        cell = fields[key]
                        target = cell.hyperlink.target if cell.hyperlink else None
                        if target and target.startswith(("https://", "http://")):
                            links.append(dict(etichetta=key, url=target))
                        elif get(key):
                            item[key] = get(key)
                    if links:
                        item["link"] = links
                yield item
    finally:
        workbook.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("excel", nargs="+", type=Path)
    parser.add_argument("--out", type=Path, default=Path("data/esame"))
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    for path in sorted(args.excel):
        cases = list(leggi(path))
        key = "storico" if "23 anni" in path.name else str(cases[0]["anno"])
        (args.out / f"{key}.json").write_text(json.dumps(cases, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
        print(key, len(cases), dict(Counter(case["materia"] for case in cases)))
