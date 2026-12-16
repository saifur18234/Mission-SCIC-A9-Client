import Link from "next/link";

const GettingData = async () => {
  const products = [
    {
      _id: "1",
      productName: "Wireless Headphones",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
      description: "High-quality wireless headphones with noise cancellation.",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">All Products</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product._id}
            className="border rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition"
          >
            <img
              src={product.image}
              alt={product.productName}
              className="w-full h-52 object-cover"
            />

            <div className="p-5">
              <h2 className="text-xl font-bold mb-2">{product.productName}</h2>

              <p className="text-gray-600 mb-4">{product.description}</p>

              <Link
                href={`get-data/${product._id}`}
                className="inline-block bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <p className="text-center text-gray-500">No products found!</p>
      )}
    </div>
  );
};

export default GettingData;
