import React from 'react';
import type { TaxInput, TaxResult } from '../types';
import { formatShekel } from '../utils/format';

type Props = {
  state: TaxInput;
  result: TaxResult;
};

type Part = {
  name: string;
  value: number;
  /** Цвет закреплён за категорией и не зависит от того, какие части показаны. */
  color: string;
};

export const TaxChart: React.FC<Props> = ({ result }) => {
  if (!result.grossIncome) {
    return null;
  }

  const allParts: Part[] = [
    { name: 'Чистый доход', value: result.netIncomeYearly, color: '#257de0' },
    { name: 'Подоходный налог', value: result.incomeTax?.totalIncomeTax ?? 0, color: '#f47230' },
    { name: 'Битуах леуми', value: result.bituahLeumi?.totalBituahLeumi ?? 0, color: '#00b894' },
    { name: 'Мас бриют', value: result.bituahLeumi?.totalMasBriut ?? 0, color: '#f2a600' },
    { name: 'НДС', value: result.vat?.netVat ?? 0, color: '#ee7fac' },
    { name: 'Пенсия', value: result.pension?.pensionContribution ?? 0, color: '#008a17' },
    { name: 'Керен иштальмут', value: result.pension?.kerenContribution ?? 0, color: '#6a4ce2' },
    {
      name: 'Налог на прибыль и дивиденды',
      value:
        (result.corporate?.corporateTax ?? 0) +
        (result.corporate?.dividendTax ?? 0) +
        (result.corporate?.masYesefOnDividends ?? 0),
      color: '#ec4647',
    },
  ];

  // Отрицательные и нулевые части (например, убыток или возврат НДС) в долях не показываются.
  const parts = allParts.filter((part) => part.value > 0);
  const total = parts.reduce((sum, part) => sum + part.value, 0);

  if (total <= 0) {
    return null;
  }

  const share = (value: number): string => `${((value / total) * 100).toFixed(1)}%`;

  return (
    <section className="rounded-xl bg-white p-4 shadow-md">
      <details className="group">
        <summary className="flex cursor-pointer items-center justify-between font-semibold text-slate-900 hover:text-blue-600">
          <span>📈 Куда уходит доход</span>
          <span className="text-sm transition-transform group-open:rotate-180">▼</span>
        </summary>

        <div className="mt-4">
          <div
            className="flex h-4 w-full gap-0.5 overflow-hidden rounded"
            role="img"
            aria-label={parts.map((part) => `${part.name}: ${share(part.value)}`).join(', ')}
          >
            {parts.map((part) => (
              <div
                key={part.name}
                title={`${part.name}: ${formatShekel(part.value)} ₪ (${share(part.value)})`}
                style={{ flexGrow: part.value, flexBasis: 0, minWidth: 2, backgroundColor: part.color }}
              />
            ))}
          </div>

          <ul className="mt-3 space-y-1.5 text-xs">
            {parts.map((part) => (
              <li key={part.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: part.color }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 text-slate-700">{part.name}</span>
                <span className="whitespace-nowrap font-semibold tabular-nums text-slate-900">
                  {formatShekel(part.value)} ₪
                </span>
                <span className="w-12 text-right tabular-nums text-slate-500">{share(part.value)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-slate-500">Суммы за год, доли от их общей суммы.</p>
        </div>
      </details>
    </section>
  );
};
