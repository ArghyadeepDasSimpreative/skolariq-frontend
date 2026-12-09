export function formatDateTime(dateStr) {
    const date = new Date(dateStr);

    const year = date.getFullYear();
    const month = padZero(date.getMonth() + 1); // Months are 0-based
    const day = padZero(date.getDate());

    let hours = date.getHours();
    const minutes = padZero(date.getMinutes());
    const seconds = padZero(date.getSeconds());

    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // Convert hour '0' to '12'

    const formattedDate = `${year}/${month}/${day}`;
    const formattedTime = `${padZero(hours)}:${minutes}:${seconds} ${ampm}`;

    return (
        <span>
            {formattedDate}
            <br />
            {formattedTime}
        </span>
    ); // Returning JSX with <br /> for the line break
}

function padZero(num) {
    return num < 10 ? '0' + num : num;
}
