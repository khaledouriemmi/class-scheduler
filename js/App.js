function buildFeedback(schedule, days, times) {
  // Helper to convert time to index
  const timeToIndex = (time) => times.indexOf(time);
  
  // 1. Check for duplicates
  const courseCounts = {};
  const duplicateCourses = [];
  Object.values(schedule).forEach(course => {
    if (course) {
      courseCounts[course.id] = (courseCounts[course.id] || 0) + 1;
      if (courseCounts[course.id] === 2) {
        duplicateCourses.push(course.name);
      }
    }
  });

  // 2. Daily load analysis
  const dailyLoad = {};
  const heavyDays = [];
  const lightDays = [];
  days.forEach(day => {
    dailyLoad[day] = Object.keys(schedule).filter(key => key.startsWith(day + '-')).length;
    if (dailyLoad[day] >= 4) heavyDays.push(day);
    if (dailyLoad[day] === 0) lightDays.push(day);
  });

  // 3. Gaps analysis
  const gaps = [];
  days.forEach(day => {
    const daySlots = Object.keys(schedule)
      .filter(key => key.startsWith(day + '-'))
      .map(key => timeToIndex(key.split('-')[1]))
      .sort((a, b) => a - b);

    for (let i = 0; i < daySlots.length - 1; i++) {
      const gap = daySlots[i + 1] - daySlots[i] - 1;
      if (gap > 0) {
        gaps.push({
          day,
          fromTime: times[daySlots[i]],
          toTime: times[daySlots[i + 1]],
          gapBlocks: gap
        });
      }
    }
  });

  // 4. Back-to-back sequences
  const backToBack = [];
  days.forEach(day => {
    const daySlots = Object.keys(schedule)
      .filter(key => key.startsWith(day + '-'))
      .map(key => timeToIndex(key.split('-')[1]))
      .sort((a, b) => a - b);

    let sequence = [daySlots[0]];
    for (let i = 1; i < daySlots.length; i++) {
      if (daySlots[i] === daySlots[i - 1] + 1) {
        sequence.push(daySlots[i]);
      } else {
        if (sequence.length >= 2) {
          backToBack.push({
            day,
            start: times[sequence[0]],
            end: times[sequence[sequence.length - 1]]
          });
        }
        sequence = [daySlots[i]];
      }
    }
    if (sequence.length >= 2) {
      backToBack.push({
        day,
        start: times[sequence[0]],
        end: times[sequence[sequence.length - 1]]
      });
    }
  });

  // 5. Earliest/Latest
  let earliest = null;
  let latest = null;
  Object.keys(schedule).forEach(key => {
    const [day, time] = key.split('-');
    const timeIndex = timeToIndex(time);
    if (!earliest || timeIndex < timeToIndex(earliest.time)) {
      earliest = { day, time };
    }
    if (!latest || timeIndex > timeToIndex(latest.time)) {
      latest = { day, time };
    }
  });

  // 6. Stats
  const stats = {
    totalBlocks: Object.keys(schedule).length,
    daysUsed: days.filter(day => dailyLoad[day] > 0).length,
    averagePerDay: Object.keys(schedule).length / Math.max(1, days.filter(day => dailyLoad[day] > 0).length)
  };
  stats.averagePerDay = Math.round(stats.averagePerDay * 10) / 10;

  // 7. Score calculation
  let score = 100;
  score -= Math.min(40, duplicateCourses.length * 20); // Duplicates
  score -= heavyDays.length * 10; // Heavy days
  // Time penalties based on chosen range
  const earlyHourPenalty = times[0].startsWith('07:') ? 10 :
                          times[0].startsWith('08:') ? 5 : 0;
  const lateHourPenalty = times[times.length - 1].startsWith('21:') ? 10 :
                         times[times.length - 1].startsWith('20:') ? 5 : 0;
  
  if (earliest && timeToIndex(earliest.time) === 0) score -= earlyHourPenalty; // Very early
  if (latest && timeToIndex(latest.time) === times.length - 1) score -= lateHourPenalty; // Very late
  score -= Math.min(15, gaps.filter(g => g.gapBlocks >= 2).length * 5); // Large gaps
  score += Math.min(9, backToBack.length * 3); // Back-to-back bonus
  score = Math.max(0, Math.min(100, score));

  // 8. Messages
  const messages = [];
  if (duplicateCourses.length > 0) {
    messages.push(`Duplicate: ${duplicateCourses.join(', ')}`);
  }
  if (heavyDays.length > 0) {
    messages.push(`Heavy days: ${heavyDays.join(', ')} (4+ blocks)`);
  }
  if (gaps.length > 0) {
    messages.push(`Gaps detected: e.g., ${gaps[0].day} ${gaps[0].fromTime}–${gaps[0].toTime}`);
  }
  if (backToBack.length > 0) {
    messages.push(`Compact stretches: ${backToBack[0].day} ${backToBack[0].start}→${backToBack[0].end}`);
  }
  if (earliest && timeToIndex(earliest.time) === 0) {
    messages.push('A course starts very early');
  }
  if (latest && timeToIndex(latest.time) === times.length - 1) {
    messages.push('A course ends very late');
  }
  if (lightDays.length > 0) {
    messages.push(`Free days: ${lightDays.join(', ')}`);
  }
  messages.push(`Total ${stats.totalBlocks} blocks across ${stats.daysUsed} days (avg ${stats.averagePerDay}/day)`);
  messages.push(`Balance score: ${score}/100`);

  return {
    conflicts: duplicateCourses.map(name => `Course "${name}" is scheduled multiple times`),
    duplicateCourses,
    dailyLoad,
    heavyDays,
    lightDays,
    gaps,
    backToBack,
    earliest,
    latest,
    stats,
    score,
    messages
  };
}

function generateTimeSlots(startHour, endHour) {
  const slots = [];
  for (let hour = startHour; hour <= endHour; hour++) {
    slots.push(hour.toString().padStart(2, '0') + ':00');
  }
  return slots;
}

function App() {
  const [courses, setCourses] = React.useState([
    { id: 1, name: 'Math' },
    { id: 2, name: 'Physics' },
    { id: 3, name: 'Chemistry' },
    { id: 4, name: 'Computer Science' },
    { id: 5, name: 'Biology' }
  ]);

  const [timeRange, setTimeRange] = React.useState({
    startHour: 8,
    endHour: 18
  });

  const handleTimeRangeChange = (type, value) => {
    const newValue = parseInt(value);
    
    setTimeRange(prev => {
      let newRange = { ...prev };
      
      if (type === 'startHour') {
        newRange.startHour = newValue;
        if (newValue >= prev.endHour) {
          newRange.endHour = Math.min(23, newValue + 1);
        }
      } else {
        newRange.endHour = newValue;
        if (newValue <= prev.startHour) {
          newRange.startHour = Math.max(0, newValue - 1);
        }
      }
      
      // Clear schedule slots that are outside the new time range
      const validTimes = generateTimeSlots(newRange.startHour, newRange.endHour);
      setSchedule(prevSchedule => {
        const newSchedule = {};
        Object.entries(prevSchedule).forEach(([key, value]) => {
          const [day, time] = key.split('-');
          if (validTimes.includes(time)) {
            newSchedule[key] = value;
          }
        });
        return newSchedule;
      });
      
      return newRange;
    });
  };

  const [schedule, setSchedule] = React.useState({});
  
  const handleAddCourse = (courseName) => {
    if (!courseName.trim()) return;
    const newId = Math.max(0, ...courses.map(c => c.id)) + 1;
    setCourses([...courses, { id: newId, name: courseName }]);
  };

  const handleDropCourse = (cellKey, course) => {
    if (Object.values(schedule).some(c => c && c.id === course.id)) return;
    setSchedule(prev => ({ ...prev, [cellKey]: course }));
  };

  const handleRemoveCourse = (cellKey) => {
    setSchedule(prev => {
      const next = { ...prev };
      delete next[cellKey];
      return next;
    });
  };

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const times = generateTimeSlots(timeRange.startHour, timeRange.endHour);
  const feedback = buildFeedback(schedule, days, times);

  return React.createElement(
    'div',
    { className: 'container' },
    [
      React.createElement(
        'div',
        { key: 'left-panel', className: 'left-panel' },
        [
          React.createElement(TimeRangeSelector, {
            key: 'time-selector',
            timeRange,
            onTimeRangeChange: handleTimeRangeChange
          }),
          React.createElement(CourseList, { 
            key: 'course-list', 
            courses: courses, 
            schedule,
            onAddCourse: handleAddCourse
          })
        ]
      ),
      React.createElement(ScheduleGrid, { 
        key: 'schedule-grid', 
        schedule,
        timeRange,
        onDropCourse: handleDropCourse, 
        onRemoveCourse: handleRemoveCourse 
      }),
      React.createElement(FeedbackPanel, {
        key: 'feedback-panel',
        feedback
      })
    ]
  );
}

document.addEventListener('DOMContentLoaded', () => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    React.createElement(React.StrictMode, null,
      React.createElement(App)
    )
  );
});
