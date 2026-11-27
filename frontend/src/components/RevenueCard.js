import React from 'react';
import { TrendingUp, TrendingDown, IndianRupee } from 'lucide-react';
import '../styles/RevenueCard.css';

const RevenueCard = ({ title, amount, trend }) => {
  const isPos = String(trend).startsWith('+');
  return (
    <div className="revenue-card glass shadow-bold">
      <div className="card-glare"></div>
      <div className="card-top-row">
        <p className="card-title">{title}</p>
        <span className="card-icon-pill">
          <IndianRupee size={14} />
        </span>
      </div>
      <div className="card-amount-row">
        <h2 className="card-amount">₹{Number(amount).toLocaleString('en-IN')}</h2>
        <span className={`card-trend ${isPos ? 'pos' : 'neg'}`}>
          {isPos ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {trend}
        </span>
      </div>
      <div className="card-progress-bar">
        <div
          className="progress-fill"
          style={{
            width: Number(amount) > 0 ? '78%' : '32%',
            background: isPos
              ? 'linear-gradient(90deg, #8b5cf6 0%, #a855f7 55%, #34d399 100%)'
              : 'linear-gradient(90deg, #a855f7 0%, #f43f5e 100%)'
          }}
        ></div>
      </div>
    </div>
  );
};

export default RevenueCard;
