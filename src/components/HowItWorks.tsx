import React from 'react';
import { VAT } from '../constants/vatRates';
import { CORPORATE_TAX } from '../constants/corporateTax';
import { BASE_POINTS, NEKUDA_VALUE } from '../constants/nekudotZikuy';
import { BITUAH_LEUMI } from '../constants/bituahLeumi';
import { formatShekel } from '../utils/format';

const percent = (rate: number): string => `${Math.round(rate * 100)}%`;

export const HowItWorks: React.FC = () => (
  <section className="mt-10 rounded-xl bg-white p-4 shadow-md sm:p-6">
    <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">Как считается</h2>
    <div className="mt-4 max-w-3xl space-y-5 text-sm leading-relaxed text-slate-700">
      <div>
        <h3 className="font-semibold text-slate-900">Какие налоги и отчисления учитываются?</h3>
        <p className="mt-1">
          Для самозанятых калькулятор считает подоходный налог (מס הכנסה) по прогрессивной шкале и
          надбавку на высокие доходы (мас ясеф), взносы в Битуах леуми (ביטוח לאומי) и налог на
          здоровье мас бриют (מס בריאות), а для осек мурше ещё и НДС (מע״מ). База для расчёта
          — оборот минус расходы. Битуах леуми и мас бриют считаются по сниженной ставке до порога
          и по полной выше него; {percent(BITUAH_LEUMI.deductiblePortion)} взносов Битуах леуми
          вычитаются из налогооблагаемого дохода. По желанию можно добавить взносы в пенсию и керен
          иштальмут: калькулятор учтёт и сами взносы, и налоговые льготы по ним.
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-slate-900">
          Чем осек патур отличается от осек мурше?
        </h3>
        <p className="mt-1">
          Осек патур (эсек патур, עוסק פטור) не начисляет НДС и не платит его в бюджет, но его
          годовой оборот ограничен: при обороте выше {formatShekel(VAT.exemptThreshold)} ₪
          калькулятор предупредит, что нужно регистрироваться как осек мурше. Осек мурше (эсек
          мурше, עוסק מורשה) платит НДС {percent(VAT.rate)} с оборота внутри Израиля; экспорт
          считается по нулевой ставке, а входящий НДС по расходам можно зачесть. Подоходный
          налог, Битуах леуми и мас бриют для обоих статусов считаются одинаково.
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-slate-900">Как считается компания (хевра баам)?</h3>
        <p className="mt-1">
          Для компании (חברה בע״מ) калькулятор берёт налог на прибыль{' '}
          {percent(CORPORATE_TAX.rate)}, а с той части прибыли, которую вы выводите дивидендами,
          — налог на дивиденды: {percent(CORPORATE_TAX.dividendTaxRegular)} или{' '}
          {percent(CORPORATE_TAX.dividendTaxMajor)} для существенного акционера (בעל מניות מהותי),
          плюс мас ясеф на крупные дивиденды. Зарплата владельца и взносы в Битуах леуми с неё в
          этом режиме не учитываются.
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-slate-900">Что такое некудот зикуй?</h3>
        <p className="mt-1">
          Некудот зикуй (נקודות זיכוי) — это налоговые баллы, которые уменьшают не доход, а сам
          подоходный налог: каждый балл снижает его на {formatShekel(NEKUDA_VALUE)} ₪ в год.
          Резидент Израиля получает {String(BASE_POINTS.maleResident).replace('.', ',')} балла,
          резидентка — {String(BASE_POINTS.femaleResident).replace('.', ',')}. Дополнительные баллы
          в калькуляторе можно указать за детей, статус родителя-одиночки, службу в армии,
          академическую степень, инвалидность и для новых репатриантов. Отдельно учитывается
          льгота за проживание в льготном населённом пункте (יישוב מזכה).
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-slate-900">Насколько точен расчёт?</h3>
        <p className="mt-1">
          Ставки и пороги заданы на 2026 налоговый год. Расчёт — это оценка: он не учитывает
          все возможные льготы и частные случаи, поэтому перед принятием решений сверьте цифры с
          бухгалтером или налоговым консультантом.
        </p>
      </div>
    </div>
  </section>
);
