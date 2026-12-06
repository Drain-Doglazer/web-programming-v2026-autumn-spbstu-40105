import {ChevronLeft, ChevronRight} from 'lucide-react';
import {useLayoutEffect, useRef, useState} from 'react';
import type {Product} from '../types';
import {ProductCard} from './ProductCard';
import styles from './Carousel.module.css';

const GAP = 24;

interface CarouselProps {
  title: string;
  products: Product[];
  onOpen: (product: Product, trigger: HTMLElement | null) => void;
}

export function Carousel({title, products, onOpen}: CarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState({visible: 4, step: 0});
  const [offset, setOffset] = useState(0);
  const [withTransition, setWithTransition] = useState(true);

  const count = products.length;
  const loop = count > metrics.visible;

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const measure = () => {
      const width = viewport.clientWidth;
      const visible = width >= 1000 ? 4 : width >= 620 ? 3 : 2;
      setMetrics({visible, step: (width + GAP) / visible});
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  const jumpInstantly = (nextOffset: number, then?: () => void) => {
    setWithTransition(false);
    setOffset(nextOffset);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setWithTransition(true);
        then?.();
      });
    });
  };

  const handlePrev = () => {
    if (offset <= 0) {
      jumpInstantly(count, () => setOffset(count - 1));
      return;
    }
    setWithTransition(true);
    setOffset((value) => value - 1);
  };

  const handleNext = () => {
    setWithTransition(true);
    setOffset((value) => value + 1);
  };

  const handleTransitionEnd = () => {
    if (offset >= count) {
      setWithTransition(false);
      setOffset((value) => value % count);
    }
  };

  if (count === 0) {
    return null;
  }

  const items = loop ? [...products, ...products] : products;
  const itemWidth = metrics.step > 0 ? metrics.step - GAP : 0;

  return (
    <section className={styles.section} aria-label={title}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        {loop && (
          <div className={styles.controls}>
            <button
              type="button"
              className={styles.arrow}
              onClick={handlePrev}
              aria-label={`${title}: прокрутить назад`}
            >
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.arrow}
              onClick={handleNext}
              aria-label={`${title}: прокрутить вперёд`}
            >
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <div className={styles.viewport} ref={viewportRef}>
        <div
          className={styles.track}
          style={{
            transform: `translateX(${-offset * metrics.step}px)`,
            transition: withTransition ? 'transform 0.35s ease' : 'none',
            gap: GAP,
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {items.map((product, itemIndex) => {
            const isClone = itemIndex >= count;
            return (
              <div
                key={`${product.id}-${itemIndex}`}
                className={styles.item}
                style={{width: itemWidth || undefined}}
                aria-hidden={isClone || undefined}
                ref={
                  isClone
                    ? (el) => {
                        el?.setAttribute('inert', '');
                      }
                    : undefined
                }
              >
                <ProductCard product={product} onOpen={onOpen} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
