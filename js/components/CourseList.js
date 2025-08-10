function CourseList(props) {
  const { courses, schedule, onAddCourse } = props;
  const [newCourseName, setNewCourseName] = React.useState('');
  const scheduledIds = new Set(Object.values(schedule).map(c => c && c.id).filter(Boolean));
  const availableCourses = courses.filter(c => !scheduledIds.has(c.id));

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddCourse(newCourseName);
    setNewCourseName('');
  };

  return React.createElement(
    'div',
    { className: 'course-list' },
    [
      React.createElement('h2', { key: 'header' }, 'Available Courses'),
      React.createElement(
        'form',
        {
          key: 'add-form',
          className: 'add-course-form',
          onSubmit: handleSubmit,
          style: {
            marginBottom: '15px',
            display: 'flex',
            gap: '8px'
          }
        },
        [
          React.createElement('input', {
            key: 'input',
            type: 'text',
            value: newCourseName,
            onChange: (e) => setNewCourseName(e.target.value),
            placeholder: 'Enter course name',
            style: {
              padding: '8px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              flex: 1
            }
          }),
          React.createElement('button', {
            key: 'button',
            type: 'submit',
            style: {
              padding: '8px 16px',
              borderRadius: '4px',
              border: '1px solid #0066cc',
              backgroundColor: '#0066cc',
              color: 'white',
              cursor: 'pointer'
            }
          }, 'Add Course')
        ]
      ),
      ...availableCourses.map((course) =>
        React.createElement(
          'div',
          {
            key: course.id,
            draggable: true,
            onDragStart: (e) => e.dataTransfer.setData('text/plain', JSON.stringify(course)),
            className: 'draggable-course',
            style: { 
              border: '1px solid #ccc', 
              margin: '5px 0', 
              padding: '8px', 
              borderRadius: '4px', 
              background: '#f0f8ff',
              cursor: 'grab',
              transition: 'all 0.2s ease'
            }
          },
          course.name
        )
      )
    ]
  );
}
