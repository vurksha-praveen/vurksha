export const getProductId = (p) => {
  if (!p) return undefined;
  const id = p._id ?? p.id;
  return id != null ? id.toString() : undefined;
};
