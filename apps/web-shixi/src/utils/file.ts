function formatFileSize(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = Number.parseFloat((bytes / k ** i).toFixed(decimals));

  return `${size} ${sizes[i]}`;
}

function isImage(href: string): boolean {
  return /\.(?:png|jpe?g|gif|webp|svg)(?:\?.*)?$/i.test(href);
}

export { formatFileSize, isImage };
