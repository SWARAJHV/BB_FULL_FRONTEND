import React, { useEffect, useState } from "react";
import { fetchReminders } from "../api/api";
import "./Reminders.css";

export default function Reminders() {
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    fetchReminders()
      .then(setReminders)
      .catch(console.error);
  }, []);

  return (
    <div className="reminders-page">
      <h2>Reminders</h2>

      <div className="reminders-list">
        {reminders.length > 0 ? (
          reminders.map((r) => (
            <div className="reminder-card" key={r.id}>
              <div className="reminder-message">{r.message}</div>
              <div className="reminder-footer">
                <span className="reminder-date">
                  {r.remindAt
                    ? new Date(r.remindAt).toLocaleString()
                    : "-"}
                </span>
              </div>
            </div>
          ))
        ) : (
          <p style={{ color: "#777" }}>No reminders</p>
        )}
      </div>
    </div>
  );
}
