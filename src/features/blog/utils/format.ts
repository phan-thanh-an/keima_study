export const truncateChars = (value: string, maxLength: number): string => {
  return value.length > maxLength ? `${value.slice(0, maxLength)}...` : value;
};

export const truncateWords = (value: string, numWords: number): string => {
  const words = value.trim().split(/\s+/);
  if (words.length <= numWords) return value;
  return `${words.slice(0, numWords).join(" ")}...`;
};
