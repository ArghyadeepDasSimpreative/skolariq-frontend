export function scrollToTopSmooth() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

export function getQuestionType(type) {
  switch (type) {
    case "fill":
      return "Fill in the Blank";
    case "MCQ":
      return "Multiple Choice Question";
    case "multiple_correct":
      return "Multiple Correct Options";
    default:
      return "Unknown Type";
  }
}

export function isTimeExceeded(inputTime) {
  const inputDate = new Date(inputTime);
  const now = new Date();
  return inputDate < now;
}


  