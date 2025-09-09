import React, { useState, useEffect } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./CalendarView.css";

const CalendarView = ({ payments }) => {
  const [hoveredDate, setHoveredDate] = useState(null);
  const [hoveredPayments, setHoveredPayments] = useState([]);

  const getPaymentsForDate = (date) =>
    payments.filter(
      (p) => new Date(p.dueDate).toDateString() === date.toDateString()
    );

  const tileClassName = ({ date, view }) => {
    if (view === "month" && getPaymentsForDate(date).length > 0) {
      return "calendar-has-payment";
    }
    return null;
  };

  useEffect(() => {
    const tiles = document.querySelectorAll(".react-calendar__tile");
    tiles.forEach((tile) => {
      const abbr = tile.querySelector("abbr");
      if (!abbr) return;
      const day = parseInt(abbr.textContent, 10);
      if (isNaN(day)) return;

      const today = new Date();
      const date = new Date(today.getFullYear(), today.getMonth(), day);

      tile.onmouseenter = () => {
        setHoveredDate(date);
        setHoveredPayments(getPaymentsForDate(date));
      };
      tile.onmouseleave = () => {
        setHoveredDate(null);
        setHoveredPayments([]);
      };
    });
  }, [payments]);

  return (
    <div className="calendar-container">
      <Calendar tileClassName={tileClassName} />

      {hoveredDate && hoveredPayments.length > 0 && (
        <div className="calendar-tooltip">
          <h3>
            {hoveredDate.toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </h3>
          <ul>
            {hoveredPayments.map((p) => (
              <li key={p.id}>
                <span className="payee">{p.payee}</span>
                <span className="amount">₹{p.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
