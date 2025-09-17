import React from 'react';
import { Skeleton as AntSkeleton } from 'antd';

interface SkeletonProps {
  active?: boolean;
  avatar?: boolean | { size?: 'large' | 'small' | 'default'; shape?: 'circle' | 'square' };
  loading?: boolean;
  paragraph?: boolean | { rows?: number; width?: string | number | Array<string | number> };
  round?: boolean;
  title?: boolean | { width?: string | number };
  children?: React.ReactNode;
}

// Card Skeleton
const CardSkeleton: React.FC<{ count?: number }> = ({ count = 1 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
    {Array.from({ length: count }).map((_, index) => (
      <div
        key={index}
        style={{
          padding: 'var(--spacing-6)',
          borderRadius: 'var(--border-radius-lg)',
          border: '1px solid var(--color-gray-200)',
          backgroundColor: 'var(--color-white)',
        }}
      >
        <AntSkeleton
          active
          avatar={{ size: 'large', shape: 'circle' }}
          paragraph={{ rows: 3, width: ['100%', '80%', '60%'] }}
          title={{ width: '70%' }}
        />
      </div>
    ))}
  </div>
);

// Table Skeleton
const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({ 
  rows = 5, 
  columns = 4 
}) => (
  <div
    style={{
      padding: 'var(--spacing-6)',
      borderRadius: 'var(--border-radius-lg)',
      border: '1px solid var(--color-gray-200)',
      backgroundColor: 'var(--color-white)',
    }}
  >
    {/* Table Header */}
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: 'var(--spacing-4)',
        marginBottom: 'var(--spacing-4)',
        paddingBottom: 'var(--spacing-3)',
        borderBottom: '1px solid var(--color-gray-100)',
      }}
    >
      {Array.from({ length: columns }).map((_, index) => (
        <div
          key={index}
          style={{
            height: '16px',
            backgroundColor: 'var(--color-gray-200)',
            borderRadius: 'var(--border-radius-sm)',
            animation: 'skeleton-shimmer 2s infinite',
          }}
        />
      ))}
    </div>
    
    {/* Table Rows */}
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div
        key={rowIndex}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: 'var(--spacing-4)',
          marginBottom: 'var(--spacing-3)',
        }}
      >
        {Array.from({ length: columns }).map((_, colIndex) => (
          <div
            key={colIndex}
            style={{
              height: '14px',
              backgroundColor: 'var(--color-gray-100)',
              borderRadius: 'var(--border-radius-sm)',
              animation: 'skeleton-shimmer 2s infinite',
              animationDelay: `${(rowIndex * columns + colIndex) * 0.1}s`,
            }}
          />
        ))}
      </div>
    ))}
  </div>
);

// Dashboard Stats Skeleton
const StatsSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: `repeat(auto-fit, minmax(200px, 1fr))`,
      gap: 'var(--spacing-4)',
    }}
  >
    {Array.from({ length: count }).map((_, index) => (
      <div
        key={index}
        style={{
          padding: 'var(--spacing-6)',
          borderRadius: 'var(--border-radius-lg)',
          border: '1px solid var(--color-gray-200)',
          backgroundColor: 'var(--color-white)',
          textAlign: 'center',
        }}
      >
        {/* Icon */}
        <div
          style={{
            width: '48px',
            height: '48px',
            backgroundColor: 'var(--color-gray-200)',
            borderRadius: 'var(--border-radius-lg)',
            margin: '0 auto var(--spacing-4)',
            animation: 'skeleton-shimmer 2s infinite',
          }}
        />
        
        {/* Number */}
        <div
          style={{
            height: '32px',
            backgroundColor: 'var(--color-gray-200)',
            borderRadius: 'var(--border-radius-sm)',
            marginBottom: 'var(--spacing-2)',
            animation: 'skeleton-shimmer 2s infinite',
            animationDelay: '0.2s',
          }}
        />
        
        {/* Label */}
        <div
          style={{
            height: '16px',
            backgroundColor: 'var(--color-gray-100)',
            borderRadius: 'var(--border-radius-sm)',
            width: '80%',
            margin: '0 auto',
            animation: 'skeleton-shimmer 2s infinite',
            animationDelay: '0.4s',
          }}
        />
      </div>
    ))}
  </div>
);

// Chart Skeleton
const ChartSkeleton: React.FC<{ height?: number }> = ({ height = 300 }) => (
  <div
    style={{
      padding: 'var(--spacing-6)',
      borderRadius: 'var(--border-radius-lg)',
      border: '1px solid var(--color-gray-200)',
      backgroundColor: 'var(--color-white)',
    }}
  >
    {/* Chart Title */}
    <div
      style={{
        height: '20px',
        backgroundColor: 'var(--color-gray-200)',
        borderRadius: 'var(--border-radius-sm)',
        width: '200px',
        marginBottom: 'var(--spacing-4)',
        animation: 'skeleton-shimmer 2s infinite',
      }}
    />
    
    {/* Chart Area */}
    <div
      style={{
        height: `${height}px`,
        backgroundColor: 'var(--color-gray-50)',
        borderRadius: 'var(--border-radius-md)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Simulated chart lines */}
      <div
        style={{
          position: 'absolute',
          bottom: '20%',
          left: '10%',
          right: '10%',
          height: '2px',
          backgroundColor: 'var(--color-gray-200)',
          borderRadius: '1px',
          animation: 'skeleton-shimmer 2s infinite',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '40%',
          left: '10%',
          right: '10%',
          height: '2px',
          backgroundColor: 'var(--color-gray-200)',
          borderRadius: '1px',
          animation: 'skeleton-shimmer 2s infinite',
          animationDelay: '0.5s',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '60%',
          left: '10%',
          right: '10%',
          height: '2px',
          backgroundColor: 'var(--color-gray-200)',
          borderRadius: '1px',
          animation: 'skeleton-shimmer 2s infinite',
          animationDelay: '1s',
        }}
      />
    </div>
  </div>
);

// Form Skeleton
const FormSkeleton: React.FC<{ fields?: number }> = ({ fields = 5 }) => (
  <div
    style={{
      padding: 'var(--spacing-6)',
      borderRadius: 'var(--border-radius-lg)',
      border: '1px solid var(--color-gray-200)',
      backgroundColor: 'var(--color-white)',
    }}
  >
    {Array.from({ length: fields }).map((_, index) => (
      <div key={index} style={{ marginBottom: 'var(--spacing-4)' }}>
        {/* Label */}
        <div
          style={{
            height: '14px',
            backgroundColor: 'var(--color-gray-200)',
            borderRadius: 'var(--border-radius-sm)',
            width: '120px',
            marginBottom: 'var(--spacing-2)',
            animation: 'skeleton-shimmer 2s infinite',
            animationDelay: `${index * 0.1}s`,
          }}
        />
        
        {/* Input Field */}
        <div
          style={{
            height: '40px',
            backgroundColor: 'var(--color-gray-100)',
            borderRadius: 'var(--border-radius-md)',
            animation: 'skeleton-shimmer 2s infinite',
            animationDelay: `${index * 0.1 + 0.2}s`,
          }}
        />
      </div>
    ))}
    
    {/* Submit Button */}
    <div
      style={{
        height: '40px',
        backgroundColor: 'var(--color-gray-200)',
        borderRadius: 'var(--border-radius-md)',
        width: '120px',
        marginTop: 'var(--spacing-6)',
        animation: 'skeleton-shimmer 2s infinite',
        animationDelay: `${fields * 0.1}s`,
      }}
    />
  </div>
);

// Main Skeleton Component (wrapper around Ant Design Skeleton)
const Skeleton: React.FC<SkeletonProps> = (props) => {
  return <AntSkeleton {...props} />;
};

// Export all skeleton components
export {
  Skeleton,
  CardSkeleton,
  TableSkeleton,
  StatsSkeleton,
  ChartSkeleton,
  FormSkeleton,
};

export default Skeleton;

// CSS for shimmer animation (should be added to global styles)
/*
@keyframes skeleton-shimmer {
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: calc(200px + 100%) 0;
  }
}
*/