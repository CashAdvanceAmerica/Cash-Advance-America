/** Limits for files attached to admin emails (shared by the browser form and the server). */
export const ATTACHMENT_RULES = {
  maxFiles: 5,
  maxFileMb: 10,
  maxTotalMb: 15,
  get maxFileBytes() {
    return this.maxFileMb * 1024 * 1024;
  },
  get maxTotalBytes() {
    return this.maxTotalMb * 1024 * 1024;
  },
  accept: ".pdf,.png,.jpg,.jpeg,.gif,.webp,.doc,.docx,.xls,.xlsx,.txt",
  label: "PDF, images (PNG, JPG, GIF, WebP), Word, Excel and text files",
};

export const formatBytes = (n: number) =>
  n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
