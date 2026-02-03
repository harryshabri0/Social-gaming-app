import { transferPoints } from './database';

export const awardPoints = async (sender, receiver, action) => {
  // Logic: Harry memberikan poin kepada Teman
  const result = await transferPoints(
    sender.uid, 
    receiver.uid, 
    action.label, 
    action.value
  );
  
  if (result.success) {
    console.log(`Action ${action.label} sent!`);
  }
};