// The rule catalog, generated from backend/scans/rules/ by `python manage.py export_rules`.
// Do not edit rules.json by hand: change the rule file and export again.

import type { Severity } from "./api";
import catalog from "./rules.json";

export type RuleInfo = {
  rule_id: string;
  slug: string;
  name: string;
  cwe_id: string;
  cwe_name: string;
  severity: Severity;
  what: string;
  why: string;
  fix: string;
  example: string;
  safe_example: string;
  limitations: string;
};

export const RULES = catalog as RuleInfo[];

export function ruleBySlug(slug: string): RuleInfo | undefined {
  return RULES.find((rule) => rule.slug === slug);
}

export function ruleById(ruleId: string): RuleInfo | undefined {
  return RULES.find((rule) => rule.rule_id === ruleId);
}

export function cweUrl(cweId: string): string {
  return `https://cwe.mitre.org/data/definitions/${cweId.replace("CWE-", "")}.html`;
}
