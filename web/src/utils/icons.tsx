export function renderCategoryIcon(icon: string | null | undefined, color?: string | null) {
  if (!icon) return null;
  const trimmed = icon.trim();
  if (!trimmed) return null;
  if (trimmed.includes('fa-')) {
    const hasStyle =
      trimmed.includes('fa-solid') || trimmed.includes('fa-regular') || trimmed.includes('fa-brands');
    const className = hasStyle ? trimmed : `fa-solid ${trimmed}`;
    return <i className={className} aria-hidden="true" style={color ? { color } : undefined} />;
  }
  return <span style={color ? { color } : undefined}>{trimmed}</span>;
}
