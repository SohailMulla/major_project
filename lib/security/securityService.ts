import CryptoJS from 'crypto-js';
import { SecurityEvent } from '../types/database';

export interface LoginAttemptRecord {
  email: string;
  failedCount: number;
  lockedUntil: number | null;
  lastAttempt: string;
}

const STORAGE_KEY_LOGIN_ATTEMPTS = 'fz_security_login_attempts';
const STORAGE_KEY_SUSPICIOUS = 'fz_security_suspicious_events';
const STORAGE_KEY_SESSION_META = 'fz_security_session_meta';

export class SecurityService {
  /**
   * Generates a device browser fingerprint hash
   */
  static getDeviceFingerprint(): string {
    if (typeof window === 'undefined') return 'server';
    const raw = [
      navigator.userAgent,
      navigator.language,
      screen.colorDepth,
      screen.width + 'x' + screen.height,
      new Date().getTimezoneOffset(),
    ].join('###');
    return CryptoJS.SHA256(raw).toString().substring(0, 16);
  }

  /**
   * Records a login session with timestamp and device fingerprint for auto-logout & hijacking checks
   */
  static saveSessionWithSecurity(sessionData: Record<string, unknown>): void {
    if (typeof window === 'undefined') return;
    const meta = {
      loginTime: Date.now(),
      lastActivityTime: Date.now(),
      fingerprint: this.getDeviceFingerprint(),
      role: sessionData.role,
      email: sessionData.email,
    };
    localStorage.setItem(STORAGE_KEY_SESSION_META, JSON.stringify(meta));
  }

  /**
   * Updates last activity time for 30-min auto-logout check
   */
  static touchSession(): void {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem(STORAGE_KEY_SESSION_META);
    if (!raw) return;
    try {
      const meta = JSON.parse(raw);
      meta.lastActivityTime = Date.now();
      localStorage.setItem(STORAGE_KEY_SESSION_META, JSON.stringify(meta));
    } catch {
      // ignore
    }
  }

  /**
   * Validates if active session is expired (30 min inactivity) or hijacked (fingerprint mismatch)
   */
  static validateSession(): { valid: boolean; reason?: 'EXPIRED' | 'HIJACKED' } {
    if (typeof window === 'undefined') return { valid: true };
    const raw = localStorage.getItem(STORAGE_KEY_SESSION_META);
    if (!raw) return { valid: true };

    try {
      const meta = JSON.parse(raw);
      const now = Date.now();
      const thirtyMinutesMs = 30 * 60 * 1000;

      // 1. Inactivity check (30 minutes)
      if (now - meta.lastActivityTime > thirtyMinutesMs) {
        this.logSuspiciousEvent({
          id: `sec-${Date.now()}`,
          event_type: 'SESSION_EXPIRED',
          severity: 'LOW',
          description: `Auto-logout: session for ${meta.email} expired due to 30 min inactivity.`,
          created_at: new Date().toISOString(),
        });
        return { valid: false, reason: 'EXPIRED' };
      }

      // 2. Device Fingerprint (Session Hijacking Detection)
      const currentFp = this.getDeviceFingerprint();
      if (meta.fingerprint && meta.fingerprint !== currentFp) {
        this.logSuspiciousEvent({
          id: `sec-${Date.now()}`,
          event_type: 'SESSION_HIJACK_ATTEMPT',
          severity: 'CRITICAL',
          description: `Possible session hijacking detected for ${meta.email}! Fingerprint changed from ${meta.fingerprint} to ${currentFp}.`,
          created_at: new Date().toISOString(),
        });
        return { valid: false, reason: 'HIJACKED' };
      }

      // Update activity
      this.touchSession();
      return { valid: true };
    } catch {
      return { valid: true };
    }
  }

  /**
   * Checks if an email is locked out due to brute force (>5 failed attempts)
   */
  static checkBruteForceLock(email: string): { isLocked: boolean; remainingSeconds: number; attempts: number } {
    if (typeof window === 'undefined') return { isLocked: false, remainingSeconds: 0, attempts: 0 };
    const raw = localStorage.getItem(STORAGE_KEY_LOGIN_ATTEMPTS);
    if (!raw) return { isLocked: false, remainingSeconds: 0, attempts: 0 };

    try {
      const store: Record<string, LoginAttemptRecord> = JSON.parse(raw);
      const record = store[email.toLowerCase()];
      if (!record) return { isLocked: false, remainingSeconds: 0, attempts: 0 };

      if (record.lockedUntil && Date.now() < record.lockedUntil) {
        const remaining = Math.ceil((record.lockedUntil - Date.now()) / 1000);
        return { isLocked: true, remainingSeconds: remaining, attempts: record.failedCount };
      }

      // Lock expired
      if (record.lockedUntil && Date.now() >= record.lockedUntil) {
        delete store[email.toLowerCase()];
        localStorage.setItem(STORAGE_KEY_LOGIN_ATTEMPTS, JSON.stringify(store));
      }

      return { isLocked: false, remainingSeconds: 0, attempts: record.failedCount || 0 };
    } catch {
      return { isLocked: false, remainingSeconds: 0, attempts: 0 };
    }
  }

  /**
   * Records a failed login attempt; locks for 15 minutes upon reaching 5 failures
   */
  static recordFailedLogin(email: string): { isLockedNow: boolean; attempts: number } {
    if (typeof window === 'undefined') return { isLockedNow: false, attempts: 1 };
    const key = email.toLowerCase();
    const raw = localStorage.getItem(STORAGE_KEY_LOGIN_ATTEMPTS);
    const store: Record<string, LoginAttemptRecord> = raw ? JSON.parse(raw) : {};

    const prev = store[key] || { email: key, failedCount: 0, lockedUntil: null, lastAttempt: '' };
    prev.failedCount += 1;
    prev.lastAttempt = new Date().toISOString();

    let locked = false;
    if (prev.failedCount >= 5) {
      // 15 minutes lockout
      prev.lockedUntil = Date.now() + 15 * 60 * 1000;
      locked = true;

      // Log alert
      this.logSuspiciousEvent({
        id: `sec-${Date.now()}`,
        event_type: 'BRUTE_FORCE_LOCKOUT',
        severity: 'HIGH',
        description: `Brute-force alert: Account ${email} locked for 15 mins after 5 consecutive failed attempts.`,
        created_at: new Date().toISOString(),
      });
    }

    store[key] = prev;
    localStorage.setItem(STORAGE_KEY_LOGIN_ATTEMPTS, JSON.stringify(store));
    return { isLockedNow: locked, attempts: prev.failedCount };
  }

  /**
   * Resets failed login attempts on successful sign-in
   */
  static clearFailedLogins(email: string): void {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem(STORAGE_KEY_LOGIN_ATTEMPTS);
    if (!raw) return;
    try {
      const store: Record<string, LoginAttemptRecord> = JSON.parse(raw);
      delete store[email.toLowerCase()];
      localStorage.setItem(STORAGE_KEY_LOGIN_ATTEMPTS, JSON.stringify(store));
    } catch {
      // ignore
    }
  }

  /**
   * Suspicious Activity Logging & Admin Notification
   */
  static logSuspiciousEvent(event: SecurityEvent): void {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SUSPICIOUS);
      const list: SecurityEvent[] = raw ? JSON.parse(raw) : [];
      list.unshift(event);
      localStorage.setItem(STORAGE_KEY_SUSPICIOUS, JSON.stringify(list.slice(0, 50)));
    } catch {
      // ignore
    }
  }

  static getSuspiciousEvents(): SecurityEvent[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SUSPICIOUS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  static clearSuspiciousEvents(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY_SUSPICIOUS);
  }
}
