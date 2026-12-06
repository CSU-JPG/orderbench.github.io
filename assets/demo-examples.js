'use strict';
// All five frames follow the chronological sequence shown in the supplied paper figures.
// Goals describe the event. Progress percentages are supplied by visitors, not dataset annotations.
window.ORDERBENCH_DEMOS = {
  labels: ['B', 'D', 'A', 'C', 'E'],
  examples: [
    {id: 'sunflower', domain: 'Daily Life', title: 'Plant growth', subject: 'sunflower growth',
      goal: 'A sunflower grows from a seedling into a fully blooming plant.',
      stages: ['Seedling', 'Young plant', 'Developing bud', 'Opening flower', 'Full bloom']},
    {id: 'sunrise', domain: 'Daily Life', title: 'Sunrise', subject: 'a sunrise over mountains',
      goal: 'The sky brightens as the sun rises above the mountains.',
      stages: ['Before dawn', 'First light', 'Brightening sky', 'Sun appears', 'Sun rises']},
    {id: 'basketball', domain: 'Daily Life', title: 'Basketball shot', subject: 'a basketball shot',
      goal: 'A player releases a basketball, which travels into and through the hoop.',
      stages: ['Hold ball', 'Release ball', 'Ball in flight', 'Enter hoop', 'Through net']},
    {id: 'robot-stamp', domain: 'Robot', title: 'Document stamping', subject: 'a robot stamping a document',
      goal: 'A robot presses a stamp onto a document and lifts it to leave a mark.',
      stages: ['Ready stamp', 'Approach page', 'Press stamp', 'Lift stamp', 'Stamped page']},
    {id: 'robot-sandwich', domain: 'Robot', title: 'Sandwich making', subject: 'a robot making a sandwich',
      goal: 'A robot places fillings onto bread and closes the sandwich with another slice.',
      stages: ['Bread ready', 'Pick fillings', 'Place fillings', 'Lift toast', 'Close sandwich']},
    {id: 'robot-blocks', domain: 'Robot', title: 'Block stacking', subject: 'a robot stacking colored blocks',
      goal: 'A robot picks up colored blocks and stacks them in sequence.',
      stages: ['Grasp yellow', 'Lift yellow', 'Stack yellow', 'Pick green', 'Stack green']}
  ]
};
