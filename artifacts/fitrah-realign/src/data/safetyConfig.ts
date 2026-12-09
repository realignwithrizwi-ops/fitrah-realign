/**
 * Safety & support configuration.
 * Trigger feelings are maintained as a config array rather than hard-coded in components
 * so the list can be edited without changing UI logic.
 */
export const SAFETY_CONFIG = {
  footerText: "This space is for reflection, not therapy.",
  needSupportLabel: "Need support?",
  heavyMessage:
    "If this feels very heavy, or you have thoughts of harming yourself, please reach out to someone near you right now: a trusted person, a doctor, or your local emergency number. You don't have to carry this alone.",
  discoveryCallLabel: "Book a discovery call with Rizwi",
  discoveryCallUrl: "https://calendly.com/realignwithrizwi/discovery-call",
  discoveryCallSubtext: "This opens Calendly, outside the app.",
  triggerFeelingLabels: [
    "Emotionally low",
    "Sad",
    "Lonely",
    "Spiritually low",
    "Spiritually numb",
  ] as readonly string[],
} as const;

export function isHeavyMessageTrigger(feelingLabel: string): boolean {
  const normalized = feelingLabel.trim().toLowerCase();
  return SAFETY_CONFIG.triggerFeelingLabels.some(
    (trigger) => trigger.toLowerCase() === normalized,
  );
}
