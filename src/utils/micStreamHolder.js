let _stream = null;

export const setMicStream = (stream) => { _stream = stream; };

export const takeMicStream = () => {
  const s = _stream;
  _stream = null;
  return s;
};
