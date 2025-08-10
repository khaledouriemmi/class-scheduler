function ScheduleGrid(props) {
  const { schedule, timeRange, onDropCourse, onRemoveCourse } = props;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const times = Array.from({ length: timeRange.endHour - timeRange.startHour + 1 }, (_, i) => 
    (timeRange.startHour + i).toString().padStart(2, '0') + ':00'
  );

  return React.createElement(
    'div',
    { className: 'schedule-grid' },
    [
      React.createElement('h2', { key: 'header' }, 'Your Schedule'),
      React.createElement(
        'table',
        { className: 'grid-table', key: 'table' },
        [
          React.createElement(
            'thead',
            { key: 'thead' },
            React.createElement(
              'tr',
              null,
              [React.createElement('th', { key: 'blank' }), ...days.map(day => React.createElement('th', { key: day }, day))]
            )
          ),
          React.createElement(
            'tbody',
            { key: 'tbody' },
            times.map(time => React.createElement(
              'tr',
              { key: time },
              [
                React.createElement('td', { key: 'time' }, time),
                ...days.map(day => {
                  const cellKey = `${day}-${time}`;
                  const course = schedule[cellKey];
                  return React.createElement(
                    'td',
                    {
                      key: cellKey,
                      onDragOver: (e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        e.currentTarget.style.backgroundColor = '#e6f3ff';
                      },
                      onDragEnter: (e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                      },
                      onDragLeave: (e) => {
                        e.currentTarget.style.backgroundColor = '';
                      },
                      onDrop: (e) => {
                        e.preventDefault();
                        e.currentTarget.style.backgroundColor = '';
                        try {
                          const courseData = JSON.parse(e.dataTransfer.getData('text/plain'));
                          onDropCourse(cellKey, courseData);
                        } catch (err) {
                          console.error('Failed to drop course:', err);
                        }
                      },
                      style: { 
                        cursor: 'pointer',
                        minHeight: '60px'
                      }
                    },
                    course
                      ? React.createElement(
                          'div',
                          {
                            className: 'course-cell',
                            title: 'Click to remove',
                            onClick: () => onRemoveCourse(cellKey)
                          },
                          course.name
                        )
                      : null
                  );
                })
              ]
            ))
          )
        ]
      )
    ]
  );
}
