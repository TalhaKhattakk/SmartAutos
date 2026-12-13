/** Sample layouts for the AI features. Every value here is made up and only shows the design. */
import React from 'react';

const Row = ({ label, value }) => (
  <div className="flex justify-between gap-3 border-b border-amber-200/70 py-1 last:border-0">
    <span className="text-[#64748B]">{label}</span>
    <span className="text-right font-semibold">{value}</span>
  </div>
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


export const comparisonExample = (
  <p>
    Part A costs less, while Part B has a longer warranty and is new rather than used. For daily driving, Part B is the
    safer choice; choose Part A if budget matters most.
  </p>
);

