import { useEffect, useRef, useState } from 'react';
import './FaqAccordion.css';

export interface FaqItemData {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqItemData[];
  className?: string;
}

export function FaqAccordion({ items, className = '' }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className={`faq-list reveal ${className}`.trim()}>
      {items.map((item, i) => (
        <FaqItem
          key={item.question}
          item={item}
          open={openIndex === i}
          onToggle={() => setOpenIndex(openIndex === i ? null : i)}
        />
      ))}
    </div>
  );
}

interface FaqItemProps {
  item: FaqItemData;
  open: boolean;
  onToggle: () => void;
}

function FaqItem({ item, open, onToggle }: FaqItemProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState('0px');

  useEffect(() => {
    if (open && contentRef.current) {
      setMaxHeight(`${contentRef.current.scrollHeight}px`);
    } else {
      setMaxHeight('0px');
    }
  }, [open]);

  return (
    <div className={`faq-item${open ? ' open' : ''}`}>
      <button className="faq-q" onClick={onToggle}>
        {item.question}
        <span className="ico"></span>
      </button>
      <div className="faq-a" ref={contentRef} style={{ maxHeight }}>
        <p>{item.answer}</p>
      </div>
    </div>
  );
}
