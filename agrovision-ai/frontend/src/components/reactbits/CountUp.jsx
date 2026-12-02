import React, { useRef, useEffect } from 'react';

const Counter = ({ endValue, duration, className }) => {
  const ref = useRef();
  const [currentValue, setCurrentValue] = React.useState(0);

  useEffect(() => {
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(endValue * easeOut);
      setCurrentValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [endValue, duration]);

  return <span ref={ref} className={className}>{currentValue}</span>;
};

export default Counter;
