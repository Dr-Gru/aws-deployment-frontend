import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { useReviews } from '@/hooks/useReviews';

interface ReviewSummaryProps {
  serviceId: string;
  className?: string;
}

export const ReviewSummary = ({ serviceId, className = "" }: ReviewSummaryProps) => {
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const { getAverageRating, getReviewCount } = useReviews();

  useEffect(() => {
    const loadReviewData = async () => {
      const [rating, count] = await Promise.all([
        getAverageRating(serviceId),
        getReviewCount(serviceId)
      ]);
      setAverageRating(rating);
      setReviewCount(count);
    };

    loadReviewData();
  }, [serviceId, getAverageRating, getReviewCount]);

  if (reviewCount === 0) {
    return (
      <div className={`flex items-center gap-1 text-sm text-muted-foreground ${className}`}>
        <Star className="h-4 w-4" />
        No reviews yet
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-1 text-sm ${className}`}>
      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
      <span className="font-medium">{averageRating}</span>
      <span className="text-muted-foreground">({reviewCount})</span>
    </div>
  );
};