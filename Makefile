.PHONY: test e2e audit check serve og i18n live

test:
	NODE_OPTIONS="--require ./scripts/local-dns.cjs" npx vitest run --pool=forks

e2e:
	python3 scripts/e2e_check.py --shots snapshots

audit:
	bash scripts/audit_local.sh

live:
	python3 scripts/live_check.py

check:
	python3 harness/check.py

serve:
	python3 scripts/static_server.py . 8080

og:
	python3 scripts/make_og.py

i18n:
	python3 _mk_i18n.py --write
