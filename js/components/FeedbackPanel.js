function FeedbackPanel(props) {
  const { feedback } = props;
  
  const getIconClass = (type) => {
    switch (type) {
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'success': return '✅';
      default: return 'ℹ️';
    }
  };

  return React.createElement(
    'div',
    { className: 'feedback-panel' },
    [
      React.createElement('h2', { key: 'header' }, 'Schedule Feedback'),
      React.createElement(
        'div',
        { 
          key: 'score',
          className: 'score-badge',
          style: {
            backgroundColor: feedback.score >= 80 ? '#4caf50' : 
                           feedback.score >= 60 ? '#ff9800' : '#f44336',
            color: 'white'
          }
        },
        feedback.score + '/100'
      ),
      React.createElement(
        'div',
        { key: 'messages', className: 'feedback-messages' },
        feedback.messages.slice(0, 6).map((msg, i) => {
          const type = msg.startsWith('Duplicate') || msg.startsWith('Conflict') ? 'error' :
                      msg.startsWith('Heavy') || msg.startsWith('Gap') || msg.includes('08:00') || msg.includes('16:00') ? 'warning' :
                      msg.startsWith('Compact') ? 'success' : 'info';
          
          return React.createElement(
            'div',
            { 
              key: i,
              className: `feedback-message fbk-${type}`
            },
            [getIconClass(type), ' ', msg]
          );
        })
      ),
      React.createElement(
        'div',
        { key: 'stats', className: 'feedback-stats' },
        [
          React.createElement(
            'div',
            { key: 'summary', className: 'stats-row' },
            [
              React.createElement('span', { key: 'blocks' }, `Blocks: ${feedback.stats.totalBlocks}`),
              React.createElement('span', { key: 'days' }, `Days: ${feedback.stats.daysUsed}`),
              React.createElement('span', { key: 'avg' }, `Avg: ${feedback.stats.averagePerDay}`)
            ]
          ),
          React.createElement(
            'div',
            { key: 'times', className: 'stats-row' },
            [
              feedback.earliest && React.createElement('span', { key: 'earliest' }, 
                `Earliest: ${feedback.earliest.day} ${feedback.earliest.time}`
              ),
              feedback.latest && React.createElement('span', { key: 'latest' }, 
                `Latest: ${feedback.latest.day} ${feedback.latest.time}`
              )
            ]
          )
        ]
      )
    ]
  );
}
