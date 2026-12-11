export function getInitials(name: string) {
	const parts = name
		.split(/\s+/)
		.map((part) => part.replace(/[^A-Za-z]/g, ''))
		.filter(Boolean);

	if (parts.length === 0) return 'NA';
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

	return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** A quiet 4:5 placeholder with the person's initials, used until a photo is added. */
export function generateFallbackAvatar(name: string) {
	const safeName = name || 'Unknown';
	const initials = getInitials(safeName);
	const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" role="img" aria-label="${safeName}">
      <rect width="400" height="500" fill="#ebe7df" />
      <text
        x="50%"
        y="50%"
        dominant-baseline="central"
        text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif"
        font-size="120"
        letter-spacing="4"
        fill="#9a9184"
      >${initials}</text>
    </svg>
  `.trim();

	return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
