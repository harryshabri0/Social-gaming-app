// src/lib/seedActions.js
import { db } from "./firebase";
import { doc, setDoc } from "firebase/firestore";

const predefinedActions = [
  { id: 'respect', label: 'Respect Given', value: 10, icon: '⭐' },
  { id: 'help', label: 'Helping Hand', value: 20, icon: '🤝' },
  { id: 'toxic', label: 'Toxic Behavior', value: -15, icon: '⚠️' },
  { id: 'carry', label: 'Carrying Team', value: 50, icon: '🏆' },
];

export const seedActions = async () => {
  for (const action of predefinedActions) {
    await setDoc(doc(db, "actions", action.id), action);
  }
  console.log("Actions seeded!");
};