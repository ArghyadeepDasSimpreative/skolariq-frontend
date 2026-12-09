export function extractCommaSeparatedValues(str) {
  if (!str || typeof str !== 'string') return [];
  return str.replace(/\s+/g, '').split(',').filter(Boolean);
}

export function capitalizeFirstLetter(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getUserInstituteIds() {
  try {
    const userData = JSON.parse(localStorage.getItem("userData"));

    if (!userData || userData.role == 0) {
      return "";
    }

    if (!Array.isArray(userData.institutes)) {
      return "";
    }

    // Collect IDs and join by comma
    return userData.institutes.map(inst => inst.child_institute_id);
  } catch (error) {
    console.error("Error parsing userData:", error);
    return "";
  }
}


