'use client';
import { useId, useState, useEffect } from 'react';

export default function Tabs({ tabs = [], active = 0, onChange }) {
  const id = useId();
  const [idx, setIdx] = useState(active);

  useEffect(() => { setIdx(active); }, [active]);

  function select(i) {
    setIdx(i);
    onChange && onChange(i);
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = e.key === 'ArrowRight'
        ? (idx + 1) % tabs.length
        : (idx - 1 + tabs.length) % tabs.length;
      select(next);
    }
  }

  return (
    <div className="tabs">
      <div className="tablist" role="tablist" aria-label="Admin sections" onKeyDown={onKeyDown}>
        {tabs.map((t, i) => (
          <button
            key={t.label}
            role="tab"
            className="tab"
            aria-selected={i === idx}
            aria-controls={`${id}-panel-${i}`}
            id={`${id}-tab-${i}`}
            onClick={() => select(i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tabs.map((t, i) => (
        <div
          key={t.label}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          className="tabpanel"
          hidden={i !== idx}
        >
          {i === idx && t.content}
        </div>
      ))}
    </div>
  );
}
