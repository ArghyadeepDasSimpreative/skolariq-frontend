import React, { useEffect, useState } from 'react';

function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine); // Initial state based on the current online status
  const [showAlert, setShowAlert] = useState(false); // To control when the offline alert should be shown
  const [showOnlineMessage, setShowOnlineMessage] = useState(false); // To control when the "You are online" message should appear

  useEffect(() => {
    // Function to handle the online event
    const handleOnline = () => {
      setIsOnline(true);
      setShowAlert(false); // Hide the offline alert immediately when going online
      setShowOnlineMessage(true); // Show the "You are online" message
      // Hide the "You are online" message after 3 seconds
      setTimeout(() => setShowOnlineMessage(false), 3000);
    };

    // Function to handle the offline event
    const handleOffline = () => {
      setIsOnline(false);
      setShowAlert(true); // Show the offline alert when going offline
    };

    // Add event listeners for online and offline events
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup the event listeners when the component unmounts
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []); // Empty dependency array to run only once when the component mounts

  return (
    <div>
      {/* Offline Alert */}
      {showAlert && !isOnline && (
        <div className="fixed top-0 left-0 right-0 bg-red-600 text-white text-center py-2 px-4 z-50">
          You are currently offline.
        </div>
      )}

      {/* Online Message */}
      {showOnlineMessage && isOnline && !showAlert && (
        <div className="fixed top-0 left-0 right-0 bg-green-600 text-white text-center py-2 px-4 z-50">
          You are online.
        </div>
      )}
    </div>
  );
}

export default NetworkStatus;
