function ProductSkeleton() {
  return (
    <div className="bg-white rounded shadow-sm p-3 flex flex-col animate-pulse">
      <div className="h-44 bg-gray-200 rounded mb-3" />
      <div className="h-3 bg-gray-200 rounded w-3/4 mb-2" />
      <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
      <div className="h-4 bg-gray-200 rounded w-1/3" />
    </div>
  );
}

export default ProductSkeleton;
