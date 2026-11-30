#!/usr/bin/env python3
"""Gera site/roteiro.js (Central) a partir do roteiro lido da planilha.
O roteiro mora na aba Roteiro da Pipeline Licitações desde 29/11/2026; scripts/roteiro_planilha.py
grava roteiro.json na raiz e este script o transforma no arquivo que a página usa (e que sai cifrado).
O app de Edição lê a mesma aba direto, sem passar por aqui."""
import json, os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
r = json.load(open(os.path.join(RAIZ, "roteiro.json"), encoding="utf-8"))
js = json.dumps(r, ensure_ascii=False, separators=(",", ":"))
open(os.path.join(RAIZ, "site", "roteiro.js"), "w", encoding="utf-8").write(
    "/* gerado por scripts/gerar_roteiro.py a partir da aba Roteiro da planilha: não edite aqui */\nwindow.ROTEIRO=" + js + ";\n")
print("roteiro.js atualizado,", len(js), "bytes")
