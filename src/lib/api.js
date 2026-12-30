import { supabase, supabaseUrl } from './supabase';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const UPLOADS_BASE_URL = import.meta.env.VITE_UPLOADS_BASE_URL || 'http://localhost:5000';

/**
 * Returns true only when the Express backend should be called:
 * - A non-localhost API URL was explicitly configured, OR
 * - Both the API URL and the running browser origin are localhost/127.0.0.1.
 * Prevents production Vercel visitors from stalling on unreachable http://localhost:5000.
 */
export function shouldUseLocalBackend() {
  const isLocalApi = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(API_BASE_URL);
  if (!isLocalApi) return true;
  if (typeof window === 'undefined') return false;
  return /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
}

/**
 * fetch() wrapper with an AbortController timeout so offline backends fail fast.
 */
export async function fetchWithTimeout(url, options = {}, timeoutMs = 1500) {
  if (typeof AbortController === 'undefined') {
    return fetch(url, options);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Resolves full asset URL for uploaded files, resumes, or remote image URLs.
 * Always prioritizes direct public Supabase Storage URLs.
 * @param {string} path
 * @param {string} [type] Optional asset type: 'resume' | 'image' | 'brochure'
 * @returns {string}
 */
export function getAssetUrl(path, type = 'general') {
  if (!path) return '';

  let cleanPath = path.replace(/\\/g, '/').trim();

  // If already an absolute HTTP/HTTPS URL, data URL, or bundled public asset path -> return as-is
  if (
    cleanPath.startsWith('http://') ||
    cleanPath.startsWith('https://') ||
    cleanPath.startsWith('data:') ||
    cleanPath.startsWith('/brands/') ||
    cleanPath.startsWith('/clients/') ||
    cleanPath.startsWith('/products/') ||
    cleanPath.startsWith('/industries/') ||
    cleanPath.startsWith('/blogs/')
  ) {
    return cleanPath;
  }

  // Check if Supabase is configured
  const activeSupaUrl = import.meta.env.VITE_SUPABASE_URL || supabaseUrl;
  if (activeSupaUrl && !activeSupaUrl.includes('placeholder.supabase.co')) {
    let bucket = 'uploads';
    if (type === 'brochure' || cleanPath.includes('/brochures/')) {
      bucket = 'brochures';
    } else if (
      type === 'resume' ||
      cleanPath.includes('/resumes/') ||
      cleanPath.endsWith('.doc') ||
      cleanPath.endsWith('.docx')
    ) {
      bucket = 'resumes';
    }

    const rawFileName = cleanPath.split('/').pop();
    let fileName = rawFileName;
    try { fileName = decodeURIComponent(rawFileName); } catch (_) {}

    if (fileName) {
      return `${activeSupaUrl}/storage/v1/object/public/${bucket}/${encodeURIComponent(fileName)}`;
    }
  }

  // Fallback if not absolute and Supabase inactive
  if (cleanPath.startsWith('/')) cleanPath = cleanPath.slice(1);
  if (!cleanPath.startsWith('uploads/')) {
    if (type === 'resume' || cleanPath.endsWith('.pdf') || cleanPath.endsWith('.doc') || cleanPath.endsWith('.docx')) {
      cleanPath = `uploads/resumes/${cleanPath}`;
    } else if (type === 'brochure') {
      cleanPath = `uploads/brochures/${cleanPath}`;
    } else {
      cleanPath = `uploads/images/${cleanPath}`;
    }
  }

  return `${UPLOADS_BASE_URL}/${cleanPath}`;
}

/**
 * Converts any standard YouTube URL (watch, youtu.be, shorts, embed) into an embeddable YouTube URL.
 * @param {string} url
 * @returns {string|null}
 */
export function getYouTubeEmbedUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const cleanUrl = url.trim();

  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/ ]{11})/;
  const match = cleanUrl.match(regExp);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }

  if (cleanUrl.includes('youtube.com/embed/')) {
    return cleanUrl;
  }
  return null;
}


