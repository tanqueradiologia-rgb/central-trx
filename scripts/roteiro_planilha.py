#!/usr/bin/env python3
"""Lê o roteiro comercial da aba "Roteiro" da planilha Pipeline Licitações TRX e grava roteiro.json
na raiz (arquivo de trabalho, fora do repositório). Desde 29/11/2026 o roteiro mora na planilha,
como a régua e os dados de dinheiro (regra de 17/11/2026), e não no código do repositório público.

Formato da aba: linha 1 = cabeçalho (Chave, Conteudo); cada linha seguinte tem uma chave do roteiro
(versao, papeis, regras, particulares, licitacoes, quadro...) e o conteúdo dela em JSON.

Migração: se a aba ainda não existe e config/roteiro.json existe, a aba é criada a partir do arquivo.
Variável de ambiente GOOGLE_SA_JSON: chave da conta de serviço (a mesma da medição do fluxo).
"""
import json, os, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LICIT_SHEET = "1ReCnYKNThynTD6-xxvyuDKQ33pakPrZBDqg_1U0PPe8"
ABA = "Roteiro"
OBRIGATORIAS = ("regras", "particulares", "licitacoes", "quadro")


def main():
    from google.oauth2 import service_account
    from googleapiclient.discovery import build
    info = json.loads(os.environ["GOOGLE_SA_JSON"])
    cred = service_account.Credentials.from_service_account_info(
        info, scopes=["https://www.googleapis.com/auth/spreadsheets"])
    api = build("sheets", "v4", credentials=cred, cache_discovery=False).spreadsheets()
    meta = api.get(spreadsheetId=LICIT_SHEET, fields="sheets.properties.title").execute()
    tem = {s["properties"]["title"] for s in meta.get("sheets", [])}
    antigo = os.path.join(RAIZ, "config", "roteiro.json")
    if ABA not in tem:
        if not os.path.exists(antigo):
            raise SystemExit("roteiro: a aba Roteiro não existe na Pipeline Licitações e não há arquivo para semear.")
        r = json.load(open(antigo, encoding="utf-8"))
        linhas = [["Chave", "Conteudo (JSON; fonte única do roteiro da Central e do app de Edição)"]]
        linhas += [[k, json.dumps(v, ensure_ascii=False)] for k, v in r.items()]
        api.batchUpdate(spreadsheetId=LICIT_SHEET, body={"requests": [{"addSheet": {"properties": {
            "title": ABA, "gridProperties": {"frozenRowCount": 1}}}}]}).execute()
        api.values().update(spreadsheetId=LICIT_SHEET, range=f"{ABA}!A1", valueInputOption="RAW",
                            body={"values": linhas}).execute()
        print(f"roteiro: aba {ABA} criada na planilha com {len(linhas) - 1} chaves")
    v = api.values().get(spreadsheetId=LICIT_SHEET, range=f"{ABA}!A2:B").execute().get("values", [])
    r = {}
    for linha in v:
        if len(linha) < 2 or not str(linha[0]).strip():
            continue
        try:
            r[str(linha[0]).strip()] = json.loads(linha[1])
        except Exception as e:
            raise SystemExit(f"roteiro: o conteúdo da chave {linha[0]} na aba {ABA} não é JSON válido ({e}).")
    falta = [k for k in OBRIGATORIAS if k not in r]
    if falta:
        raise SystemExit(f"roteiro: faltam as chaves {', '.join(falta)} na aba {ABA}; nada foi gerado.")
    json.dump(r, open(os.path.join(RAIZ, "roteiro.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"OK roteiro: {len(r)} chaves lidas da planilha")


if __name__ == "__main__":
    sys.exit(main())
