from django.core.management.base import BaseCommand

from scans.catalog import sync_rule_catalog


class Command(BaseCommand):
    help = "Copy the rule definitions in scans/rules/ into the CWE and RULE tables."

    def handle(self, *args, **options):
        count = sync_rule_catalog()
        self.stdout.write(self.style.SUCCESS(f"Rule catalog up to date: {count} rules."))
