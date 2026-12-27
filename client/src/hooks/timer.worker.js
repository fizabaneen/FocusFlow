self.onmessage = () => {
  setInterval(() => self.postMessage(null), 500);
};
