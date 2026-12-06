import {ArrowLeft, ArrowRight, Check, Sparkles} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import type {Product} from '../types';
import type {
  Budget,
  MatchAnswers,
  Priority,
  Purpose,
} from '../utils/gadgetMatch';
import {
  BUDGET_OPTIONS,
  findMatches,
  PRIORITY_OPTIONS,
  PURPOSE_OPTIONS,
} from '../utils/gadgetMatch';
import {formatPrice} from '../utils/format';
import {CartControls} from './CartControls';
import {Modal} from './Modal';
import {ProductBadges} from './ProductBadges';
import {RatingStars} from './RatingStars';
import {ErrorView, PageSpinner} from './StatusView';
import styles from './GadgetMatch.module.css';

type QuestionKey = keyof MatchAnswers;
type Step = 0 | 1 | 2 | 'result';

const QUESTIONS: {
  key: QuestionKey;
  title: string;
  options: {value: string; label: string}[];
}[] = [
  {key: 'purpose', title: 'Для чего нужен гаджет?', options: PURPOSE_OPTIONS},
  {key: 'budget', title: 'Какой бюджет?', options: BUDGET_OPTIONS},
  {key: 'priority', title: 'Что важнее всего?', options: PRIORITY_OPTIONS},
];

interface GadgetMatchProps {
  products: Product[] | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function GadgetMatch({
  products,
  loading,
  error,
  onRetry,
}: GadgetMatchProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className={styles.section} aria-labelledby="gadget-match-title">
      <div className={styles.promo}>
        <div className={styles['promo-text']}>
          <span className={styles['promo-badge']}>
            <Sparkles size={15} aria-hidden="true" />
            Gadget Match
          </span>
          <h2 className={styles['promo-title']} id="gadget-match-title">
            Не знаешь, что выбрать?
          </h2>
          <p className={styles['promo-subtitle']}>
            Ответь на три вопроса — подберём подходящие гаджеты
          </p>
        </div>
        <button
          type="button"
          className={`btn ${styles['promo-button']}`}
          onClick={() => setOpen(true)}
        >
          Подобрать гаджет за 30 секунд
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <GadgetMatchModal
          products={products}
          loading={loading}
          error={error}
          onRetry={onRetry}
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  );
}

function GadgetMatchModal({
  products,
  loading,
  error,
  onRetry,
  onClose,
}: GadgetMatchProps & {onClose: () => void}) {
  const [step, setStep] = useState<Step>(0);
  const [answers, setAnswers] = useState<Record<QuestionKey, string | null>>({
    purpose: null,
    budget: null,
    priority: null,
  });
  const [advancing, setAdvancing] = useState(false);
  const timerRef = useRef<number | null>(null);
  const stepBodyRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (step === 'result') {
      stepBodyRef.current?.querySelector<HTMLElement>('h3')?.focus();
      return;
    }
    stepBodyRef.current?.querySelector<HTMLElement>('button')?.focus();
  }, [step]);

  const result = useMemo(() => {
    if (
      step !== 'result' ||
      !products ||
      !answers.purpose ||
      !answers.budget ||
      !answers.priority
    ) {
      return null;
    }
    return findMatches(products, {
      purpose: answers.purpose as Purpose,
      budget: answers.budget as Budget,
      priority: answers.priority as Priority,
    });
  }, [step, products, answers]);

  const selectOption = (key: QuestionKey, value: string) => {
    if (advancing) {
      return;
    }
    setAnswers((prev) => ({...prev, [key]: value}));
    setAdvancing(true);
    timerRef.current = window.setTimeout(() => {
      setAdvancing(false);
      setStep((prev) => (prev === 0 ? 1 : prev === 1 ? 2 : 'result'));
    }, 220);
  };

  const goBack = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setAdvancing(false);
    setStep((prev) => (prev === 1 ? 0 : prev === 2 ? 1 : prev));
  };

  const reset = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setAdvancing(false);
    setAnswers({purpose: null, budget: null, priority: null});
    setStep(0);
  };

  const showInCatalog = () => {
    onClose();
    navigate('/catalog', {
      state: result ? {catalogFilters: result.catalogFilters} : undefined,
    });
  };

  const question = step === 'result' ? null : QUESTIONS[step];
  const progressPercent =
    step === 'result' ? 100 : ((step + 1) / QUESTIONS.length) * 100;

  return (
    <Modal
      ariaLabel="Gadget Match — подбор гаджета"
      onClose={onClose}
      size="lg"
    >
      <div className={styles.wizard}>
        <header className={styles['wizard-head']}>
          <span className={styles['promo-badge']}>
            <Sparkles size={15} aria-hidden="true" />
            Gadget Match
          </span>
          <h2 className={styles['wizard-title']}>
            {question ? question.title : 'Ваши гаджеты'}
          </h2>
          <div className={styles.progress}>
            <span className={styles['progress-label']}>
              {step === 'result'
                ? 'Готово'
                : `Шаг ${step + 1} из ${QUESTIONS.length}`}
            </span>
            <div
              className={styles['progress-bar']}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
            >
              <div
                className={styles['progress-fill']}
                style={{width: `${progressPercent}%`}}
              />
            </div>
          </div>
        </header>

        <div className={styles['step-body']} ref={stepBodyRef}>
          {loading ? (
            <PageSpinner label="Загружаем товары…" />
          ) : error ? (
            <ErrorView message={error} onRetry={onRetry} />
          ) : !question ? (
            <MatchResults
              result={result}
              onReset={reset}
              onShowInCatalog={showInCatalog}
            />
          ) : (
            <div className={styles.step} key={step}>
              <div className={styles.options}>
                {question.options.map((option, index) => {
                  const selected = answers[question.key] === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={`${styles.option} ${selected ? styles['option-selected'] : ''}`}
                      onClick={() => selectOption(question.key, option.value)}
                      data-autofocus={
                        index === 0 && step === 0 ? true : undefined
                      }
                      disabled={advancing && !selected}
                    >
                      <span>{option.label}</span>
                      {selected ? (
                        <Check size={18} aria-hidden="true" />
                      ) : (
                        <ArrowRight
                          size={18}
                          className={styles['option-arrow']}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {typeof step === 'number' && step > 0 && (
                <button
                  type="button"
                  className={styles['back-button']}
                  onClick={goBack}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Назад
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

function MatchResults({
  result,
  onReset,
  onShowInCatalog,
}: {
  result: ReturnType<typeof findMatches> | null;
  onReset: () => void;
  onShowInCatalog: () => void;
}) {
  if (!result || result.items.length === 0) {
    return (
      <div className={styles.step}>
        <p className={styles.notice}>
          Не удалось подобрать товары — попробуйте изменить ответы.
        </p>
        <div className={styles['result-buttons']}>
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            Пройти заново
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.step}>
      {result.notice && (
        <p className={styles.notice} role="status">
          {result.notice}
        </p>
      )}
      <div className={styles['result-list']}>
        {result.items.map((item) => (
          <article key={item.product.id} className={styles['result-card']}>
            <img
              src={item.product.image}
              alt={item.product.name}
              className={styles['result-image']}
              width={600}
              height={450}
            />
            <div className={styles['result-info']}>
              <div className={styles['result-top']}>
                <ProductBadges
                  isNew={item.product.isNew}
                  isHit={item.product.isHit}
                />
                <h3 className={styles['result-name']} tabIndex={-1}>
                  {item.product.name}
                </h3>
                <RatingStars rating={item.product.rating} />
              </div>
              <p className={styles['result-why']}>{item.explanation}</p>
              <div className={styles['result-bottom']}>
                <span className={styles['result-price']}>
                  {formatPrice(item.product.price)}
                </span>
                <CartControls productId={item.product.id} small />
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className={styles['result-buttons']}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onShowInCatalog}
        >
          Показать подходящие в каталоге
        </button>
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          Пройти заново
        </button>
      </div>
    </div>
  );
}
