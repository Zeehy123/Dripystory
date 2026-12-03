const day = () => new Date().toLocaleDateString("en-CA");

export const getGoal = () => Number(localStorage.getItem("sf_goal")) || 300;
export const setGoal = (n) => localStorage.setItem("sf_goal", String(n));

export function getToday() {
  try {
    const d = JSON.parse(localStorage.getItem("sf_today"));
    return d && d.day === day() ? d.words : 0;
  } catch {
    return 0;
  }
}

export function addToday(n) {
  localStorage.setItem(
    "sf_today",
    JSON.stringify({ day: day(), words: getToday() + n }),
  );
}
