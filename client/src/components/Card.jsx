import React from "react";

export default function Card({ title, items = [] }) {
  return (
    <div className="card">
      <div className="card-title">{title}</div>
      <div className="card-items">
        {items.map((it, i) => (
          <div key={i} className="card-item">
            <div className="card-item-left">{it.icon && <span className="item-icon">{it.icon}</span>}</div>
            <div className="card-item-body">
              <div className="item-title">{it.title}</div>
              {it.subtitle && <div className="item-sub">{it.subtitle}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}