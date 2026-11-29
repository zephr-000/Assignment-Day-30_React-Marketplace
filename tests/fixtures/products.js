// Deliberately small test fixtures. Production always requests Fake Store API.
export const products = Array.from({ length: 11 }, (_, index) => ({
  id: index + 1,
  title: `Produk uji ${index + 1}`,
  price: (index + 1) * 10,
  category: index < 9 ? "men's clothing" : 'electronics',
  image: `https://example.com/product-${index + 1}.png`,
  description: `Deskripsi produk uji ${index + 1}`,
  rating: { rate: 4, count: 20 },
}))
export const categories = ["men's clothing", 'electronics']
