import ruleData from '../../data/rules.json';
import type { CountryCode } from './questionRepository';

/**
 * One comparison card. The Pakistani side is a general observation: no readable
 * copy of the law was available to check it. The local side was checked against
 * the linked official page on local_checked_on.
 */
export interface Rule {
  id: string;
  country: CountryCode;
  topic: string;
  pakistan_en: string;
  pakistan_ur: string;
  local_en: string;
  local_ur: string;
  /** Explains what the difference means for the learner. */
  tip_en: string;
  tip_ur: string;
  pakistan_status: 'general_observation';
  local_status: 'source_checked';
  local_source_ref: string;
  local_source_url: string;
  local_checked_on: string;
}

const rules = ruleData as Rule[];

export class RuleRepository {
  getRules(country: CountryCode): Rule[] {
    return rules.filter((rule) => rule.country === country);
  }

  /** The same tip all day, moving to the next one tomorrow. */
  getTipOfTheDay(country: CountryCode, now: Date = new Date()): Rule | null {
    const countryRules = this.getRules(country);
    if (countryRules.length === 0) return null;
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    return countryRules[day % countryRules.length];
  }
}

export const ruleRepository = new RuleRepository();
