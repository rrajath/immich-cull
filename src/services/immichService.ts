/**
 * Immich service for interacting with Immich API
 *
 * This service handles:
 * - Album fetching
 * - Asset loading with pagination
 * - Asset deletion (move to trash)
 * - EXIF timestamp extraction
 */

import { ImmichConfig } from '../components/SettingsModal';
import { ImageItem } from '../types';

export interface ImmichAlbum {
  id: string;
  albumName: string;
  albumThumbnailAssetId: string | null;
  assetCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ImmichAsset {
  id: string;
  type: 'IMAGE' | 'VIDEO';
  originalPath: string;
  originalFileName: string;
  fileCreatedAt: string;
  fileModifiedAt: string;
  localDateTime: string;
  exifInfo?: {
    dateTimeOriginal?: string;
    latitude?: number;
    longitude?: number;
  };
}

export class ImmichService {
  private config: ImmichConfig;
  private baseUrl: string;

  constructor(config: ImmichConfig) {
    this.config = config;
    // In development, use relative URLs to leverage Vite proxy (avoids CORS)
    // In production, use the full server URL
    if (import.meta.env.DEV) {
      this.baseUrl = '';
    } else {
      this.baseUrl = config.url.replace(/\/$/, ''); // Remove trailing slash
    }
  }

  /**
   * Fetch all albums from Immich
   */
  async getAlbums(): Promise<ImmichAlbum[]> {
    const response = await fetch(`${this.baseUrl}/api/albums`, {
      headers: {
        "x-api-key": this.config.apiKey,
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch albums: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Fetch assets from an album with pagination
   */
  async getAlbumAssets(
    albumId: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ assets: ImmichAsset[]; hasMore: boolean }> {
    // Immich API uses skip/take for pagination
    const skip = (page - 1) * pageSize;

    const response = await fetch(
      `${this.baseUrl}/api/albums/${albumId}`,
      {
        headers: {
          "x-api-key": this.config.apiKey,
          "Accept": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch album assets: ${response.statusText}`);
    }

    const album = await response.json();
    const allAssets: ImmichAsset[] = album.assets || [];

    // Filter to only images
    const imageAssets = allAssets.filter((asset: ImmichAsset) => asset.type === "IMAGE");

    // Apply pagination
    const assets = imageAssets.slice(skip, skip + pageSize);
    const hasMore = skip + pageSize < imageAssets.length;

    return { assets, hasMore };
  }

  /**
   * Fetch ALL assets from an album (no pagination)
   */
  async getAllAlbumAssets(albumId: string): Promise<ImmichAsset[]> {
    const response = await fetch(
      `${this.baseUrl}/api/albums/${albumId}`,
      {
        headers: {
          "x-api-key": this.config.apiKey,
          "Accept": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch album assets: ${response.statusText}`);
    }

    const album = await response.json();
    const allAssets: ImmichAsset[] = album.assets || [];

    // Filter to only images
    return allAssets.filter((asset: ImmichAsset) => asset.type === "IMAGE");
  }

  /**
   * Fetch all assets (for Library view when Immich is configured)
   */
  async getAllAssets(
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ assets: ImmichAsset[]; hasMore: boolean }> {
    const skip = (page - 1) * pageSize;

    const response = await fetch(
      `${this.baseUrl}/api/assets?take=${pageSize}&skip=${skip}&isArchived=false`,
      {
        headers: {
          "x-api-key": this.config.apiKey,
          "Accept": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch assets: ${response.statusText}`);
    }

    const allAssets: ImmichAsset[] = await response.json();

    // Filter to only images
    const imageAssets = allAssets.filter((asset: ImmichAsset) => asset.type === "IMAGE");

    return {
      assets: imageAssets,
      hasMore: imageAssets.length === pageSize,
    };
  }

  /**
   * Fetch asset thumbnail as blob and return object URL
   * This keeps the API key in headers (secure) instead of query params
   */
  async getAssetThumbnailUrl(assetId: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/assets/${assetId}/thumbnail?size=preview`, {
      headers: {
        "x-api-key": this.config.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch thumbnail: ${response.statusText}`);
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }

  /**
   * Fetch full asset as blob and return object URL
   * This keeps the API key in headers (secure) instead of query params
   */
  async getAssetUrl(assetId: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/assets/${assetId}/original`, {
      headers: {
        "x-api-key": this.config.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch asset: ${response.statusText}`);
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }

  /**
   * Convert Immich assets to ImageItem format
   */
  async assetsToImageItems(assets: ImmichAsset[]): Promise<ImageItem[]> {
    return Promise.all(
      assets.map(async (asset) => {
        // Extract timestamp - prefer EXIF dateTimeOriginal, fallback to localDateTime, then fileCreatedAt
        let timestamp: number;
        if (asset.exifInfo?.dateTimeOriginal) {
          timestamp = new Date(asset.exifInfo.dateTimeOriginal).getTime();
        } else if (asset.localDateTime) {
          timestamp = new Date(asset.localDateTime).getTime();
        } else {
          timestamp = new Date(asset.fileCreatedAt).getTime();
        }

        const url = await this.getAssetUrl(asset.id);

        return {
          id: asset.id,
          url,
          name: asset.originalFileName,
          file: null as any, // Not applicable for Immich assets
          timestamp,
        };
      })
    );
  }

  /**
   * Move assets to trash (soft delete)
   */
  async moveToTrash(assetIds: string[]): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/assets/trash/items`, {
      method: "POST",
      headers: {
        "x-api-key": this.config.apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: assetIds }),
    });

    if (!response.ok) {
      throw new Error(`Failed to move assets to trash: ${response.statusText}`);
    }
  }
}
