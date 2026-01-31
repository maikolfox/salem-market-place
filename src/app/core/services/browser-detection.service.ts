import { Injectable } from '@angular/core';

/**
 * Service to detect browser capabilities and provide fallbacks
 * for older Android browsers like "Internet" browser
 */
@Injectable({
  providedIn: 'root'
})
export class BrowserDetectionService {
  
  /**
   * Check if the current browser is an old Android browser (like "Internet" browser)
   * that may have limited support for modern web features
   */
  isOldAndroidBrowser(): boolean {
    if (typeof navigator === 'undefined' || !navigator.userAgent) {
      return false;
    }
    
    const ua = navigator.userAgent.toLowerCase();
    
    // Detect old Android browsers
    // - Contains "android" but not Chrome or Samsung Browser
    // - May contain "wv" (WebView) which indicates an embedded browser
    const isAndroid = ua.includes('android');
    const isChrome = ua.includes('chrome');
    const isSamsungBrowser = ua.includes('samsungbrowser');
    const isWebView = ua.includes('wv');
    
    return isAndroid && !isChrome && !isSamsungBrowser && (isWebView || ua.includes('version/'));
  }
  
  /**
   * Check if the browser supports modern CSS features
   */
  supportsModernCSS(): boolean {
    if (typeof CSS === 'undefined' || !CSS.supports) {
      return false;
    }
    
    // Check for key modern CSS features
    return CSS.supports('display', 'flex') &&
           CSS.supports('gap', '1rem') &&
           CSS.supports('inset', '0');
  }
  
  /**
   * Check if the browser supports ES6+ JavaScript features
   */
  supportsModernJS(): boolean {
    return typeof Array.prototype.includes === 'function' &&
           typeof String.prototype.includes === 'function' &&
           typeof Object.assign === 'function' &&
           typeof Promise !== 'undefined';
  }
  
  /**
   * Get browser information for debugging
   */
  getBrowserInfo(): { userAgent: string; isOldAndroid: boolean; supportsModernCSS: boolean; supportsModernJS: boolean } {
    return {
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      isOldAndroid: this.isOldAndroidBrowser(),
      supportsModernCSS: this.supportsModernCSS(),
      supportsModernJS: this.supportsModernJS()
    };
  }
}

