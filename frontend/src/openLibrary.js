// Shared helpers for Open Library, so every component builds covers the same way.
// size can be "S", "M" or "L".
export function coverUrl(coverId, size = "M") {
    if (!coverId) return null;
    return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}