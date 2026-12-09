import React, { useEffect, useState } from 'react';

const Timer = ({ minutes = 1, onFinish }) => {
    // console.log("Timer mounted with minutes:", minutes);
    const [timeLeft, setTimeLeft] = useState(minutes * 60); // in seconds

    useEffect(() => {
        if (timeLeft <= 0) {
            onFinish?.();
            return;
        }

        const interval = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [timeLeft, onFinish]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60)
            .toString()
            .padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    return (
        <div className="text-xl font-bold text-red-600 w-auto bg-red-200 rounded-md border-2 border-red-600 flex flex-col items-center justify-center gap-2 px-3 py-2">
            <div>{formatTime(timeLeft)}</div>
            {timeLeft <= 10 && timeLeft > 0 && (
                <div className="text-sm text-red-700 animate-pulse">
                    ⏳ Hurry! Only {timeLeft} seconds left!
                </div>
            )}
        </div>
    );
};

export default Timer;
