export function filterProducts(products, { query = "", category = "All", maxPrice = 100000 } = {}) {
  const normalizedQuery = query.trim().toLowerCase();

  return products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.brand.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery);
    const matchesCategory = category === "All" || product.category === category;
    const matchesPrice = product.price <= Number(maxPrice);

    return matchesSearch && matchesCategory && matchesPrice;
  });
}
