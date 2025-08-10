function TimeRangeSelector(props) {
  const { timeRange, onTimeRangeChange } = props;
  
  const hours = Array.from({ length: 24 }, (_, i) => ({
    value: i,
    label: i.toString().padStart(2, '0') + ':00'
  }));

  return React.createElement(
    'div',
    { className: 'time-range-selector' },
    [
      React.createElement('div', { key: 'header', className: 'time-range-header' }, 'Schedule Hours'),
      React.createElement(
        'div',
        { key: 'controls', className: 'time-range-controls' },
        [
          React.createElement(
            'div',
            { key: 'start', className: 'time-select-group' },
            [
              React.createElement('label', { key: 'start-label' }, 'Start Time'),
              React.createElement(
                'select',
                {
                  key: 'start-select',
                  value: timeRange.startHour,
                  onChange: (e) => onTimeRangeChange('startHour', e.target.value),
                  className: 'time-select'
                },
                hours.slice(0, 23).map(hour => 
                  React.createElement(
                    'option',
                    {
                      key: hour.value,
                      value: hour.value
                    },
                    hour.label
                  )
                )
              )
            ]
          ),
          React.createElement(
            'div',
            { key: 'end', className: 'time-select-group' },
            [
              React.createElement('label', { key: 'end-label' }, 'End Time'),
              React.createElement(
                'select',
                {
                  key: 'end-select',
                  value: timeRange.endHour,
                  onChange: (e) => onTimeRangeChange('endHour', e.target.value),
                  className: 'time-select'
                },
                hours.slice(1).map(hour => 
                  React.createElement(
                    'option',
                    {
                      key: hour.value,
                      value: hour.value
                    },
                    hour.label
                  )
                )
              )
            ]
          )
        ]
      )
    ]
  );
}
