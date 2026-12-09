/**
 * Request microphone permission and return the live stream.
 * Caller is responsible for calling stream.getTracks().forEach(t => t.stop())
 * once Speech Recognition has started — keeping the stream alive prevents the
 * browser from needing to re-initialize the hardware, eliminating the perceived delay.
 */
export const requestAudioPermission = async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Microphone access is not supported in this browser.");
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    return stream;
  } catch (error) {
    if (error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError") {
      throw new Error("Please allow microphone access to start the interview.");
    }

    if (error?.name === "NotFoundError" || error?.name === "DevicesNotFoundError") {
      throw new Error("No microphone was found. Please connect a microphone and try again.");
    }

    if (error?.name === "NotReadableError" || error?.name === "TrackStartError") {
      throw new Error("Your microphone is already in use by another application.");
    }

    throw new Error("Unable to access your microphone. Please check browser permissions.");
  }
};
