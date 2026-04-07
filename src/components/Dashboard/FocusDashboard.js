import React, { useEffect, useState } from 'react';

const secondsByType = {
  Study: 25 * 60,
  Work: 50 * 60,
  Break: 10 * 60
};

const getTodayKey = () => new Date().toISOString().slice(0, 10);

const FocusDashboard = ({ user, userData, onSaveSession, onSaveHabit, onSaveMood, activities }) => {
  const [sessionType, setSessionType] = useState('Study');
  const [timeLeft, setTimeLeft] = useState(secondsByType.Study);
  const [running, setRunning] = useState(false);

  const todayKey = getTodayKey();
  const todayHabit = userData.habits[todayKey] || {
    water: 0,
    sleepHours: 0,
    meals: { breakfast: false, lunch: false, dinner: false }
  };
  const todayMood = userData.moods[todayKey] || '';

  const [habit, setHabit] = useState(todayHabit);
  const [mood, setMood] = useState(todayMood);

  useEffect(() => {
    setTimeLeft(secondsByType[sessionType]);
    setRunning(false);
  }, [sessionType]);

  useEffect(() => {
    const habitForToday = userData.habits[todayKey] || {
      water: 0,
      sleepHours: 0,
      meals: { breakfast: false, lunch: false, dinner: false }
    };
    const moodForToday = userData.moods[todayKey] || '';
    setHabit(habitForToday);
    setMood(moodForToday);
  }, [todayKey, userData.habits, userData.moods]);

  useEffect(() => {
    if (!running) return undefined;

    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          onSaveSession(sessionType, secondsByType[sessionType]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [running, sessionType, onSaveSession]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const remainder = (seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remainder}`;
  };

  const saveHabit = (nextHabit) => {
    setHabit(nextHabit);
    onSaveHabit(todayKey, nextHabit);
  };

  const handleMealDelegation = (event) => {
    const meal = event.target.dataset.meal;
    if (!meal) return;
    const checked = event.target.checked;
    const nextHabit = {
      ...habit,
      meals: {
        ...habit.meals,
        [meal]: checked
      }
    };
    saveHabit(nextHabit);
  };

  const totalFocusToday = userData.focusSessions
    .filter((item) => item.dateKey === todayKey)
    .reduce((sum, item) => sum + item.durationSec, 0);

  const productivityScore = (() => {
    const focusPart = Math.min(50, Math.round(totalFocusToday / 60));
    const waterPart = Math.min(15, habit.water * 2);
    const sleepPart = Math.min(20, habit.sleepHours >= 7 ? 20 : habit.sleepHours * 2);
    const mealCount = Object.values(habit.meals).filter(Boolean).length;
    const mealPart = mealCount * 3;
    const moodPartMap = { Happy: 15, Neutral: 10, Stressed: 5, Tired: 3 };
    const moodPart = moodPartMap[mood] || 0;
    return Math.min(100, focusPart + waterPart + sleepPart + mealPart + moodPart);
  })();

  const streak = (() => {
    const activeDays = new Set();

    userData.focusSessions.forEach((item) => {
      activeDays.add(item.dateKey);
    });
    Object.keys(userData.habits).forEach((date) => {
      const h = userData.habits[date];
      if (h.water > 0 || h.sleepHours > 0 || Object.values(h.meals).some(Boolean)) {
        activeDays.add(date);
      }
    });
    Object.keys(userData.moods).forEach((date) => {
      activeDays.add(date);
    });

    let count = 0;
    const today = new Date();
    for (let i = 0; i < 365; i += 1) {
      const check = new Date(today);
      check.setDate(today.getDate() - i);
      const key = check.toISOString().slice(0, 10);
      if (activeDays.has(key)) {
        count += 1;
      } else {
        break;
      }
    }
    return count;
  })();

  const suggestions = (() => {
    const tips = [];
    const moodEntries = Object.entries(userData.moods);
    const stressedDays = moodEntries.filter(([, value]) => value === 'Stressed').map(([date]) => date);

    const stressFocus = userData.focusSessions
      .filter((item) => stressedDays.includes(item.dateKey))
      .reduce((sum, item) => sum + item.durationSec, 0);

    const nonStressFocus = userData.focusSessions
      .filter((item) => !stressedDays.includes(item.dateKey))
      .reduce((sum, item) => sum + item.durationSec, 0);

    if (nonStressFocus > stressFocus) {
      tips.push('Your focus drops on stressed days. Add a short break before long sessions.');
    }

    const goodSleepDays = Object.entries(userData.habits)
      .filter(([, value]) => Number(value.sleepHours) >= 7)
      .map(([date]) => date);

    const focusOnGoodSleep = userData.focusSessions
      .filter((item) => goodSleepDays.includes(item.dateKey))
      .reduce((sum, item) => sum + item.durationSec, 0);

    const focusOnLowSleep = userData.focusSessions
      .filter((item) => !goodSleepDays.includes(item.dateKey))
      .reduce((sum, item) => sum + item.durationSec, 0);

    if (focusOnGoodSleep > focusOnLowSleep) {
      tips.push('You are more productive when you sleep 7+ hours. Keep your sleep routine stable.');
    }

    if (habit.water < 6) {
      tips.push('Try drinking at least 6 glasses of water for better focus energy.');
    }

    if (tips.length === 0) {
      tips.push('Great consistency today. Continue with your current routine.');
    }

    return tips;
  })();

  return (
    <div className="dashboard-grid">
      <section className="card">
        <h2>Welcome, {user.name}</h2>
        <p className="muted">Track your focus, lifestyle, and productivity in one place.</p>
      </section>

      <section className="card">
        <h3>Focus Timer</h3>
        <div className="timer-row">
          <select value={sessionType} onChange={(event) => setSessionType(event.target.value)}>
            <option>Study</option>
            <option>Work</option>
            <option>Break</option>
          </select>
          <div className="timer-value">{formatTime(timeLeft)}</div>
        </div>
        <div className="button-row">
          <button onClick={() => setRunning(true)} disabled={running || timeLeft === 0}>
            Start
          </button>
          <button className="outline" onClick={() => setRunning(false)}>
            Pause
          </button>
          <button
            className="outline"
            onClick={() => {
              setRunning(false);
              setTimeLeft(secondsByType[sessionType]);
            }}
          >
            Reset
          </button>
        </div>
        <p className="muted">Daily focus time: {Math.round(totalFocusToday / 60)} minutes</p>
      </section>

      <section className="card">
        <h3>Habit Tracker</h3>
        <label>
          Water Intake (glasses)
          <input
            type="number"
            min="0"
            value={habit.water}
            onChange={(event) => saveHabit({ ...habit, water: Number(event.target.value) })}
          />
        </label>
        <label>
          Sleep Hours
          <input
            type="number"
            min="0"
            max="12"
            step="0.5"
            value={habit.sleepHours}
            onChange={(event) => saveHabit({ ...habit, sleepHours: Number(event.target.value) })}
          />
        </label>

        <div className="meal-box" onChange={handleMealDelegation}>
          <p>Meals</p>
          <label>
            <input type="checkbox" checked={habit.meals.breakfast} data-meal="breakfast" readOnly />
            Breakfast
          </label>
          <label>
            <input type="checkbox" checked={habit.meals.lunch} data-meal="lunch" readOnly />
            Lunch
          </label>
          <label>
            <input type="checkbox" checked={habit.meals.dinner} data-meal="dinner" readOnly />
            Dinner
          </label>
        </div>
      </section>

      <section className="card">
        <h3>Mood Tracker</h3>
        <div className="button-row wrap">
          {['Happy', 'Neutral', 'Stressed', 'Tired'].map((item) => (
            <button
              key={item}
              className={mood === item ? 'active' : 'outline'}
              onClick={() => {
                setMood(item);
                onSaveMood(todayKey, item);
              }}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="muted">Today mood: {mood || 'Not selected yet'}</p>
      </section>

      <section className="card">
        <h3>Productivity Score</h3>
        <div className="score">{productivityScore}/100</div>
        <p className="muted">Streak: {streak} day(s)</p>
      </section>

      <section className="card">
        <h3>Smart Suggestions</h3>
        <ul>
          {suggestions.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <section className="card full-width">
        <h3>Recent Activity</h3>
        {activities.length === 0 && <p className="muted">No activity yet.</p>}
        {activities.slice(0, 8).map((item) => (
          <div key={item.id} className="activity-row">
            <span>{item.text}</span>
            <small>{new Date(item.createdAt).toLocaleString()}</small>
          </div>
        ))}
      </section>
    </div>
  );
};

export default FocusDashboard;
