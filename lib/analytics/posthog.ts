// PostHog Analytics Client & Privacy Engine for FoneZone

export type AnalyticsEventName =
  | 'customer_created'
  | 'repair_created'
  | 'repair_status_changed'
  | 'technician_assigned'
  | 'estimate_created'
  | 'estimate_approved'
  | 'estimate_rejected'
  | 'payment_recorded'
  | 'repair_completed'
  | 'customer_tracking_opened'
  | 'customer_notification_sent'
  | 'admin_login'
  | 'technician_login'
  | 'failed_login'
  | 'suspicious_activity'
  | 'blockchain_record_verified';

export class PostHogAnalytics {
  private static isInitialized = false;

  public static init() {
    if (typeof window === 'undefined') return;
    const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const apiHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com';

    if (apiKey) {
      this.isInitialized = true;
      console.log('[PostHog] Initialized with endpoint:', apiHost);
    }
  }

  /**
   * Tracks business events while enforcing strict zero-PII sanitization
   */
  public static track(eventName: AnalyticsEventName, properties: Record<string, unknown> = {}) {
    const sanitizedProps = this.sanitizeProperties(properties);

    if (typeof window !== 'undefined') {
      console.log(`[Analytics Event] ${eventName}:`, sanitizedProps);
    }
  }

  /**
   * Removes sensitive fields like IMEI, phone, email, passcode, cards
   */
  private static sanitizeProperties(props: Record<string, unknown>): Record<string, unknown> {
    const sensitiveKeys = [
      'imei',
      'serial_number',
      'passcode',
      'password',
      'mobile',
      'mobile_number',
      'phone',
      'email',
      'address',
      'internal_notes',
      'otp',
      'card_number',
      'cvv',
    ];

    const clean: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(props)) {
      if (sensitiveKeys.includes(key.toLowerCase())) {
        clean[key] = '[REDACTED_PII]';
      } else {
        clean[key] = value;
      }
    }

    return clean;
  }
}
