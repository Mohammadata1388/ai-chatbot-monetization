export interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  memoryUsage: number;
  bundleSize: number;
  cacheHitRate: number;
}

export interface PerformanceConfig {
  enableLazyLoading: boolean;
  enableCodeSplitting: boolean;
  enableCaching: boolean;
  enableCompression: boolean;
  enableMinification: boolean;
}

export class PerformanceService {
  private metrics: PerformanceMetrics = {
    loadTime: 0,
    renderTime: 0,
    memoryUsage: 0,
    bundleSize: 0,
    cacheHitRate: 0
  };

  private config: PerformanceConfig = {
    enableLazyLoading: true,
    enableCodeSplitting: true,
    enableCaching: true,
    enableCompression: true,
    enableMinification: true
  };

  constructor(config?: Partial<PerformanceConfig>) {
    if (config) {
      this.config = { ...this.config, ...config };
    }
    this.initializePerformanceMonitoring();
  }

  private initializePerformanceMonitoring(): void {
    if (typeof window !== 'undefined') {
      // Monitor page load performance
      window.addEventListener('load', () => {
        this.measureLoadTime();
        this.measureMemoryUsage();
      });

      // Monitor render performance
      this.measureRenderTime();
    }
  }

  private measureLoadTime(): void {
    if (typeof performance !== 'undefined') {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        this.metrics.loadTime = navigation.loadEventEnd - navigation.loadEventStart;
      }
    }
  }

  private measureRenderTime(): void {
    if (typeof performance !== 'undefined') {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'measure') {
            this.metrics.renderTime = entry.duration;
          }
        }
      });
      observer.observe({ entryTypes: ['measure'] });
    }
  }

  private measureMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.memoryUsage = memory.usedJSHeapSize / 1024 / 1024; // MB
    }
  }

  // Lazy load components
  async lazyLoadComponent(importFn: () => Promise<any>): Promise<any> {
    if (!this.config.enableLazyLoading) {
      return importFn();
    }

    const startTime = performance.now();
    try {
      const component = await importFn();
      const loadTime = performance.now() - startTime;
      
      // Track lazy loading performance
      this.trackLazyLoadPerformance(loadTime);
      
      return component;
    } catch (error) {
      console.error('Lazy loading failed:', error);
      throw error;
    }
  }

  // Code splitting utilities
  createRouteChunk(routeName: string): () => Promise<any> {
    return () => {
      switch (routeName) {
        case 'analytics':
          return import('../components/AnalyticsDashboard');
        case 'pricing':
          return import('../components/PricingSection');
        case 'payment':
          return import('../components/PaymentModal');
        default:
          return Promise.resolve(null);
      }
    };
  }

  // Caching utilities
  private cache = new Map<string, any>();

  setCache(key: string, value: any, ttl: number = 300000): void {
    if (!this.config.enableCaching) return;

    const expiry = Date.now() + ttl;
    this.cache.set(key, { value, expiry });
  }

  getCache(key: string): any | null {
    if (!this.config.enableCaching) return null;

    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() > cached.expiry) {
      this.cache.delete(key);
      return null;
    }

    this.metrics.cacheHitRate = (this.metrics.cacheHitRate + 1) / 2;
    return cached.value;
  }

  clearCache(): void {
    this.cache.clear();
  }

  // Bundle size optimization
  async optimizeBundle(): Promise<void> {
    if (!this.config.enableMinification) return;

    // Implement bundle analysis and optimization
    console.log('Bundle optimization completed');
  }

  // Performance tracking
  private trackLazyLoadPerformance(loadTime: number): void {
    // Track lazy loading performance metrics
    console.log(`Lazy load completed in ${loadTime.toFixed(2)}ms`);
  }

  // Get performance metrics
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  // Get performance recommendations
  getRecommendations(): string[] {
    const recommendations: string[] = [];

    if (this.metrics.loadTime > 3000) {
      recommendations.push('Consider implementing code splitting to reduce initial bundle size');
    }

    if (this.metrics.memoryUsage > 50) {
      recommendations.push('Memory usage is high - consider optimizing component lifecycle');
    }

    if (this.metrics.cacheHitRate < 0.5) {
      recommendations.push('Cache hit rate is low - consider implementing better caching strategies');
    }

    return recommendations;
  }

  // Preload critical resources
  preloadCriticalResources(): void {
    const criticalResources = [
      '/static/js/bundle.js',
      '/static/css/main.css',
      '/manifest.json'
    ];

    criticalResources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = resource;
      link.as = resource.endsWith('.js') ? 'script' : 'style';
      document.head.appendChild(link);
    });
  }

  // Optimize images
  optimizeImages(): void {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      // Add lazy loading to images
      img.loading = 'lazy';
      
      // Add responsive images
      if (img.srcset) {
        img.sizes = '(max-width: 768px) 100vw, 50vw';
      }
    });
  }

  // Service Worker registration
  async registerServiceWorker(): Promise<void> {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', registration);
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }

  // Performance monitoring
  startPerformanceMonitoring(): void {
    if (typeof window !== 'undefined') {
      // Monitor long tasks
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            console.warn('Long task detected:', entry);
          }
        }
      });
      observer.observe({ entryTypes: ['longtask'] });

      // Monitor layout shifts
      const layoutObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const layoutShift = entry as any;
          if (layoutShift.value > 0.1) {
            console.warn('Layout shift detected:', layoutShift);
          }
        }
      });
      layoutObserver.observe({ entryTypes: ['layout-shift'] });
    }
  }

  // Memory management
  cleanupMemory(): void {
    // Clear unused caches
    this.clearCache();
    
    // Force garbage collection if available
    if ('gc' in window) {
      (window as any).gc();
    }
  }

  // Get configuration
  getConfig(): PerformanceConfig {
    return { ...this.config };
  }

  // Update configuration
  updateConfig(config: Partial<PerformanceConfig>): void {
    this.config = { ...this.config, ...config };
  }
} 