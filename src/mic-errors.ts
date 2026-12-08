/** Chrome and Edge hear the rep through the Web Speech API, which can send a line the moment they pause.
 * Safari has the same API but drops it often. Firefox does not have it.
 * Those cases record with the microphone and transcribe on Workers AI (`whisper-tiny-en`).
 * A denied microphone cannot be saved by Whisper: both paths need the same permission.
 */
export function micErrorMessage(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "The browser blocked the microphone. Click the lock icon in the address bar, set Microphone to Allow, then start the call again. You can type until then.";
    case "network":
      return "Speech recognition lost its network. Type your line, or start the mic again.";
    case "no-speech":
      return "No speech was heard. Talk after you start the call, or type your line.";
    case "audio-capture":
      return "No microphone was found. Plug one in, or type your line.";
    case "unsupported":
      return "This browser can't use live speech recognition. Type your line, or use Chrome or Edge.";
    default:
      return "The microphone stopped. You can type your line.";
  }
}

export function permissionMessage(name: string): string {
  if (name === "NotAllowedError" || name === "SecurityError") return micErrorMessage("not-allowed");
  if (name === "NotFoundError" || name === "NotReadableError") return micErrorMessage("audio-capture");
  return micErrorMessage("unsupported");
}
