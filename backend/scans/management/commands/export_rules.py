from django.core.management.base import BaseCommand

from scans.rule_export import FRONTEND_CATALOG, catalog_json, rule_catalog


class Command(BaseCommand):
    help = "Write the rule catalog to frontend/lib/rules.json for the public rule pages (FR-16)."

    def handle(self, *args, **options):
        FRONTEND_CATALOG.write_text(catalog_json(), encoding="utf-8", newline="\n")
        self.stdout.write(self.style.SUCCESS(f"Wrote {len(rule_catalog())} rules to {FRONTEND_CATALOG}."))
