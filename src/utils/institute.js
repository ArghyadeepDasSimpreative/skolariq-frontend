import { isAfter, isBefore } from "date-fns";
import { toast } from "react-toastify";

export function hasInstituteAffiliation() {
    try {
        const userData = JSON.parse(localStorage.getItem("userData"));
        if (!userData || !Array.isArray(userData.institutes)) return false;

        // console.log("userData institutes: ", userData.institutes.filter(
        //     (inst) => inst.is_personal_subscription === false || inst.is_personal_subscription === null || inst.is_personal_subscription === 0
        // ))

        // console.log(userData.institutes.some(
        //     (inst) => inst.is_personal_subscription === false || inst.is_personal_subscription === null || inst.is_personal_subscription === 0
        // ))

        return userData.institutes.some(
            (inst) => inst.is_personal_subscription === false || inst.is_personal_subscription === null || inst.is_personal_subscription === 0
        );
    } catch (err) {
        console.error("Error parsing userData from localStorage:", err);
        return false;
    }
}

export function isSubscriptionActive() {
    try {
        const userData = JSON.parse(localStorage.getItem("userData"));
        if (!userData?.start_date || !userData?.end_date) return false;

        const now = new Date();
        const start = new Date(userData.start_date);
        const end = new Date(userData.end_date);

        return isAfter(now, start) && isBefore(now, end);
    } catch (err) {
        console.error("Error checking subscription active state:", err);
        return false;
    }
}

export function getAllInstituteIds() {
    try {
        const userData = JSON.parse(localStorage.getItem("userData"));
        if (!userData || !Array.isArray(userData.institutes)) return null;
        const institute_ids = userData.institutes.map(institute => institute.child_institute_id);
        return institute_ids;
    }
    catch (err) {
        console.log(err);
        toast.error(`Failed to get the institutes. ${err.message}`)
    }
}
