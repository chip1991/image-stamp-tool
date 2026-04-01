import React from 'react';
import { ProductShowcaseCard } from '@/components/business/ProductShowcaseCard';

const ProductTestPage: React.FC = () => {
  const products = [
    {
      id: '1',
      title: '智能无线降噪耳机 Pro Max',
      description: '采用最新的主动降噪技术，40小时超长续航，Hi-Fi音质体验',
      price: 2999,
      originalPrice: 3999,
      rating: 4.8,
      reviewCount: 2567,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
      badge: '热销',
    },
    {
      id: '2',
      title: '专业游戏鼠标 RGB',
      description: '16000 DPI 高精度传感器，可编程按键，人体工学设计',
      price: 899,
      originalPrice: 1299,
      rating: 4.6,
      reviewCount: 1842,
      image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80',
      badge: '新品',
    },
    {
      id: '3',
      title: '机械键盘 青轴 限量版',
      description: 'Cherry MX 青轴，全键无冲，背光可调，铝合金底壳',
      price: 1599,
      rating: 4.9,
      reviewCount: 956,
      image: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&q=80',
      badge: '限量',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
            产品展示组件测试
          </h1>
          <p className="text-gray-600 text-lg">
            测试 ProductShowcaseCard 组件的功能和视觉效果
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <ProductShowcaseCard
              key={product.id}
              id={`product-${product.id}`}
              title={product.title}
              description={product.description}
              price={product.price}
              originalPrice={product.originalPrice}
              rating={product.rating}
              reviewCount={product.reviewCount}
              image={product.image}
              badge={product.badge}
              onAddToCart={() => {
                console.log('Add to cart:', product.title);
                alert(`已将 "${product.title}" 加入购物车！`);
              }}
              onViewDetails={() => {
                console.log('View details:', product.title);
                alert(`查看 "${product.title}" 的详情`);
              }}
              onFavorite={() => {
                console.log('Toggle favorite:', product.title);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductTestPage;
