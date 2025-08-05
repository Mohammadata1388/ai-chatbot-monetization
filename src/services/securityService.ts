export interface SecurityConfig {
  enableRateLimiting: boolean;
  maxRequestsPerMinute: number;
  enableInputSanitization: boolean;
  enableCSP: boolean;
  enableHTTPS: boolean;
  allowedOrigins: string[];
}

export interface RateLimitInfo {
  requests: number;
  resetTime: number;
  blocked: boolean;
}

export class SecurityService {
  private config: SecurityConfig;
  private rateLimitMap = new Map<string, RateLimitInfo>();
  private blockedIPs = new Set<string>();

  constructor(config?: Partial<SecurityConfig>) {
    this.config = {
      enableRateLimiting: true,
      maxRequestsPerMinute: 60,
      enableInputSanitization: true,
      enableCSP: true,
      enableHTTPS: true,
      allowedOrigins: ['localhost:3000', 'your-domain.com'],
      ...config
    };
  }

  // Input sanitization
  sanitizeInput(input: string): string {
    if (!this.config.enableInputSanitization) {
      return input;
    }

    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
      .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .trim();
  }

  // Rate limiting
  checkRateLimit(userId: string): { allowed: boolean; remaining: number; resetTime: number } {
    if (!this.config.enableRateLimiting) {
      return { allowed: true, remaining: this.config.maxRequestsPerMinute, resetTime: Date.now() };
    }

    const now = Date.now();
    const userLimit = this.rateLimitMap.get(userId);

    if (!userLimit || now > userLimit.resetTime) {
      // Reset rate limit
      this.rateLimitMap.set(userId, {
        requests: 1,
        resetTime: now + 60000, // 1 minute
        blocked: false
      });
      return { allowed: true, remaining: this.config.maxRequestsPerMinute - 1, resetTime: now + 60000 };
    }

    if (userLimit.blocked) {
      return { allowed: false, remaining: 0, resetTime: userLimit.resetTime };
    }

    if (userLimit.requests >= this.config.maxRequestsPerMinute) {
      userLimit.blocked = true;
      return { allowed: false, remaining: 0, resetTime: userLimit.resetTime };
    }

    userLimit.requests++;
    return { 
      allowed: true, 
      remaining: this.config.maxRequestsPerMinute - userLimit.requests, 
      resetTime: userLimit.resetTime 
    };
  }

  // XSS Protection
  validateInput(input: string): { valid: boolean; sanitized: string; errors: string[] } {
    const errors: string[] = [];
    let sanitized = input;

    // Check for script tags
    if (/<script/i.test(input)) {
      errors.push('Script tags are not allowed');
    }

    // Check for iframe tags
    if (/<iframe/i.test(input)) {
      errors.push('Iframe tags are not allowed');
    }

    // Check for javascript protocol
    if (/javascript:/i.test(input)) {
      errors.push('JavaScript protocol is not allowed');
    }

    // Check for event handlers
    if (/on\w+\s*=/i.test(input)) {
      errors.push('Event handlers are not allowed');
    }

    // Sanitize input
    sanitized = this.sanitizeInput(input);

    return {
      valid: errors.length === 0,
      sanitized,
      errors
    };
  }

  // CSRF Protection
  generateCSRFToken(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  validateCSRFToken(token: string, storedToken: string): boolean {
    return token === storedToken;
  }

  // Content Security Policy
  generateCSP(): string {
    if (!this.config.enableCSP) {
      return '';
    }

    return [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https:",
      "connect-src 'self' https://api.openai.com https://api.stripe.com",
      "frame-src 'self' https://js.stripe.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ');
  }

  // HTTPS enforcement
  enforceHTTPS(): boolean {
    if (!this.config.enableHTTPS) {
      return true;
    }

    if (typeof window !== 'undefined') {
      return window.location.protocol === 'https:';
    }

    return true;
  }

  // Origin validation
  validateOrigin(origin: string): boolean {
    return this.config.allowedOrigins.includes(origin);
  }

  // Password strength validation
  validatePasswordStrength(password: string): {
    strong: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    // Length check
    if (password.length >= 8) {
      score += 1;
    } else {
      feedback.push('Password should be at least 8 characters long');
    }

    // Uppercase check
    if (/[A-Z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain at least one uppercase letter');
    }

    // Lowercase check
    if (/[a-z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain at least one lowercase letter');
    }

    // Number check
    if (/\d/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain at least one number');
    }

    // Special character check
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain at least one special character');
    }

    return {
      strong: score >= 4,
      score,
      feedback
    };
  }

  // API key validation
  validateAPIKey(apiKey: string): boolean {
    // Basic validation for OpenAI API key format
    return /^sk-[a-zA-Z0-9]{48}$/.test(apiKey);
  }

  // Block IP address
  blockIP(ip: string): void {
    this.blockedIPs.add(ip);
  }

  // Check if IP is blocked
  isIPBlocked(ip: string): boolean {
    return this.blockedIPs.has(ip);
  }

  // Unblock IP address
  unblockIP(ip: string): void {
    this.blockedIPs.delete(ip);
  }

  // Clear rate limit for user
  clearRateLimit(userId: string): void {
    this.rateLimitMap.delete(userId);
  }

  // Get security statistics
  getSecurityStats(): {
    blockedIPs: number;
    rateLimitedUsers: number;
    totalRequests: number;
  } {
    return {
      blockedIPs: this.blockedIPs.size,
      rateLimitedUsers: this.rateLimitMap.size,
      totalRequests: Array.from(this.rateLimitMap.values()).reduce((sum, info) => sum + info.requests, 0)
    };
  }

  // Log security event
  logSecurityEvent(event: string, details: any): void {
    console.log(`Security Event: ${event}`, details);
    // In a real application, this would be sent to a logging service
  }

  // Validate file upload
  validateFileUpload(file: File): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'text/plain'];

    if (file.size > maxSize) {
      errors.push('File size exceeds 5MB limit');
    }

    if (!allowedTypes.includes(file.type)) {
      errors.push('File type not allowed');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Get configuration
  getConfig(): SecurityConfig {
    return { ...this.config };
  }

  // Update configuration
  updateConfig(config: Partial<SecurityConfig>): void {
    this.config = { ...this.config, ...config };
  }
} 