// src/utils/constants.js

/**
 * URLs
 * .replace(/\/$/, '') ensures that if you accidentally add a slash in the .env file, 
 * it gets removed. This prevents the "double-slash" bug (e.g., https://api.com//v1)
 */
export const API_BASE_URL = (process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '');

export const STATIC_ASSETS_BASE_URL = (process.env.REACT_APP_STATIC_ASSETS_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

/**
 * JWT DECODER
 * A more robust version that handles Unicode characters safely.
 * Useful for Ethiopian names or mathematical symbols in the JWT payload.
 */
export const safeJwtDecode = (token) => {
    if (!token || typeof token !== 'string' || !token.includes('.')) return {};
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (e) {
        if (process.env.NODE_ENV !== 'production') {
            console.error("JWT Decode Error:", e);
        }
        return {};
    }
};

/**
 * 🌟 BULLETPROOF HTML & ENTITY TRUNCATOR
 * Safely strips both raw tags (<p>) and escaped entities (&lt;p&gt;, &lt;strong&gt;)
 */
export const truncateHTML = (htmlString, limit = 150) => {
    if (!htmlString) return "";

    let textContent = String(htmlString)
        .replace(/&lt;[^&]*&gt;/gi, ' ')     // Strip escaped HTML entities like &lt;p&gt;, &lt;strong&gt;
        .replace(/<[^>]*>?/gm, ' ')          // Strip real HTML tags
        .replace(/&nbsp;/gi, ' ')           // Replace &nbsp; with spaces
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\s+/g, ' ')                // Collapse whitespace
        .trim();

    if (textContent.length <= limit) return textContent;
    
    return textContent.substring(0, limit) + "...";
};

/**
 * HELPER: Asset URL Resolver
 * Handles full URLs, relative paths, and backend upload paths safely
 */
export const resolveAssetUrl = (path) => {
    if (!path) return "";
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${STATIC_ASSETS_BASE_URL}${cleanPath}`;
};