#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 텍스트 노드(고유·등장순)를 data/_nodes.json 에 남긴다."""
import json, pathlib, re, sys
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parent
class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.skip=0; self.nodes=[]
    def handle_starttag(self, tag, attrs):
        if tag in ("script","style","noscript"): self.skip+=1
        for k,v in attrs:
            if k in ("aria-label","title","alt","placeholder") and v and re.search(r"[\uac00-\ud7af]", v):
                self.nodes.append(re.sub(r"\s+"," ",v).strip())
    def handle_endtag(self, tag):
        if tag in ("script","style","noscript") and self.skip: self.skip-=1
    def handle_data(self, d):
        if self.skip: return
        s=re.sub(r"\s+"," ",d).strip()
        if s and re.search(r"[\uac00-\ud7af]", s): self.nodes.append(s)
p=P(); p.feed((ROOT/"index.html").read_text(encoding="utf-8"))
nodes=list(dict.fromkeys(p.nodes))
(ROOT/"data"/"_nodes.json").write_text(json.dumps(nodes, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(nodes))
