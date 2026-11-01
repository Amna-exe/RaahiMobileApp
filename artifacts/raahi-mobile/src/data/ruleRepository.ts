import ruleData from '../../data/rules.json';
import type { CountryCode } from './questionRepository';

export interface Rule {
  id: string;
  country: CountryCode;
  topic: string;
  tip_en: string;
  tip_ur: string;
  source_ref: string;
}

const rules = ruleData as Rule[];

export class RuleRepository {
  getRules(country: CountryCode): Rule[] {
    return rules.filter((rule) => rule.country === country);
  }

  getRandomTip(country: CountryCode): Rule | null {
    const countryRules = rules.filter((rule) => rule.country === country);
    if (countryRules.length === 0) return null;
    return countryRules[Math.floor(Math.random() * countryRules.length)] ?? null;
  }
}

export const ruleRepository = new RuleRepository();
