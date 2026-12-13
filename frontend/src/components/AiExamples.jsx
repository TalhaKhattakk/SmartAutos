/** Sample layouts for the AI features. Every value here is made up and only shows the design. */
import React from 'react';

const Row = ({ label, value }) => (
  <div className="flex justify-between gap-3 border-b border-amber-200/70 py-1 last:border-0">
    <span className="text-[#64748B]">{label}</span>
    <span className="text-right font-semibold">{value}</span>
  </div>
);

export const compatibilityExample = (
  <>
    <Row label="Result" value="Compatible" />
    <Row label="Your car" value="Toyota Corolla 2018 GLi" />
    <Row label="Matched by" value="Part number and fitment catalogue" />
  </>
);

export const conditionExample = (
  <>
    <Row label="Overall grade" value="Good" />
    <Row label="Scratches" value="Light" />
    <Row label="Rust" value="None seen" />
    <Row label="Dents / cracks" value="None seen" />
    <Row label="Confidence" value="87%" />
  </>
);

export const priceExample = (
  <>
    <Row label="Suggested range" value="PKR 5,800 – 7,200" />
    <Row label="Recommended price" value="PKR 6,400" />
    <Row label="Based on" value="Brand, condition, warranty, similar parts" />
  </>
);

export const fraudExample = (
  <>
    <Row label="Risk level" value="Low (12%)" />
    <Row label="Duplicate photos" value="None found" />
    <Row label="Description" value="No warning signs" />
    <Row label="Price" value="Within normal range" />
  </>
);


export const comparisonExample = (
  <p>
    Part A costs less, while Part B has a longer warranty and is new rather than used. For daily driving, Part B is the
    safer choice; choose Part A if budget matters most.
  </p>
);

export const monitoringExample = (
  <>
    <Row label="Compatibility Checker" value="Online · 240 ms" />
    <Row label="Condition Analyzer" value="Online · 1.8 s" />
    <Row label="Price Estimator" value="Online · 310 ms" />
    <Row label="Fraud Detection" value="Slow · 4.2 s" />
    <Row label="Maintenance Advisor" value="Online · 2.1 s" />
    <Row label="Comparison Summarizer" value="Offline" />
  </>
);
