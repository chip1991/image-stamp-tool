import React from 'react';
import { ShoppingCart, Star, Heart, Eye } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface ProductShowcaseCardProps {
  id?: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  badge?: string;
  onAddToCart?: () => void;
  onViewDetails?: () => void;
  onFavorite?: () => void;
}

export const ProductShowcaseCard: React.FC<ProductShowcaseCardProps> = ({
  id = 'product-card',
  title,
  description,
  price,
  originalPrice,
  rating,
  reviewCount,
  image,
  badge,
  onAddToCart,
  onViewDetails,
  onFavorite,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const [isFavorite, setIsFavorite] = React.useState(false);

  const discount = originalPrice 
    ? Math.round(((originalPrice - price) / originalPrice) * 100) 
    : 0;

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    onFavorite?.();
  };

  const renderStars = () => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={14}
        className={`${
          index < Math.floor(rating) 
            ? 'text-yellow-400 fill-yellow-400' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <div
      id={id}
      className="group relative bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 aspect-[4/5]">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {badge && (
          <div className="absolute top-4 left-4 z-10">
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-none px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full shadow-md">
              {badge}
            </Badge>
          </div>
        )}

        {discount > 0 && (
          <div className="absolute top-4 right-4 z-10">
            <Badge className="bg-gradient-to-r from-rose-500 to-pink-600 text-white border-none px-3 py-1 text-xs font-bold rounded-full shadow-md">
              -{discount}%
            </Badge>
          </div>
        )}

        <button
          onClick={handleFavorite}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-md hover:bg-white transition-all duration-300 transform hover:scale-110 active:scale-95"
        >
          <Heart
            size={20}
            className={`transition-colors duration-300 ${
              isFavorite 
                ? 'text-rose-500 fill-rose-500' 
                : 'text-gray-600 hover:text-rose-500'
            }`}
          />
        </button>

        <div 
          className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-500 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div 
          className={`absolute bottom-4 left-4 right-4 z-20 transition-all duration-500 transform ${
            isHovered ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 bg-white text-gray-900 hover:bg-gray-100 shadow-lg rounded-xl"
              onClick={onViewDetails}
            >
              <Eye size={16} className="mr-2" />
              查看详情
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg rounded-xl"
              onClick={onAddToCart}
            >
              <ShoppingCart size={16} className="mr-2" />
              加入购物车
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center">
            {renderStars()}
          </div>
          <span className="text-sm text-gray-500 font-medium">
            ({reviewCount.toLocaleString()})
          </span>
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors duration-300">
          {title}
        </h3>

        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {description}
        </p>

        <div className="flex items-end justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              ¥{price.toLocaleString()}
            </span>
            {originalPrice && (
              <span className="text-sm text-gray-400 line-through font-medium">
                ¥{originalPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-indigo-200 transition-colors duration-500 pointer-events-none" />
    </div>
  );
};
