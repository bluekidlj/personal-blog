export type StorageItem = {
  pathname: string;
  size: number;
  uploadedAt: Date;
  url?: string;
};

export interface StorageAdapter {
  /** Get the file content as a UTF-8 string, or null if not found */
  getText(path: string): Promise<string | null>;
  /** Get the file content as a Buffer, or null if not found */
  getBuffer(path: string): Promise<Buffer | null>;
  /** Write a file. Returns the public URL when applicable */
  put(
    path: string,
    body: string | Buffer,
    options?: { contentType?: string; addRandomSuffix?: boolean },
  ): Promise<{ url: string; pathname: string }>;
  /** Delete a file */
  delete(path: string): Promise<void>;
  /** List all items under a prefix */
  list(prefix: string): Promise<StorageItem[]>;
}
