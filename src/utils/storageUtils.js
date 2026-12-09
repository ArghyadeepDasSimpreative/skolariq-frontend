const DEFAULT_CONFIG = {
  permissionGating: {
    enabled: false,
    requireWebcam: false,
    requireMicrophone: false,
    requireFullscreen: false,
  },
  activityMonitoring: {
    enabled: false,
    detectTabSwitch: true,
    detectWindowBlur: true,
    detectVisibilityChange: true,
    detectFullscreenExit: true,
  },
  actionBlocking: {
    enabled: false,
    blockCopy: false,
    blockCut: false,
    blockPaste: false,
    blockRightClick: false,
    blockShortcuts: false,
  },
  liveStreaming: {
    enabled: false,
    backendUrl: 'ws://localhost:8080/stream',
    mediaChunkInterval: 1000,
  },
  violationEngine: {
    enabled: true,
    warningThreshold: 2,
    strikeLimit: 3,
    escalationLevels: ['Warning', 'Strike 1', 'Strike 2', 'Strike 3 - Auto Submit'],
  },
  browserExtensionCheck: {
    enabled: false,
    blockedExtensions: [],
  },
};

export const saveConfig = (config) => {
  localStorage.setItem('proctorConfig', JSON.stringify(config));
};

export const loadConfig = () => {
  const saved = localStorage.getItem('proctorConfig');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse saved config:', e);
    }
  }
  // return a copy so callers don't mutate DEFAULT_CONFIG by accident
  return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
};

export const getDefaultConfig = () => {
  return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
};

export const createExamSession = (config, duration = 15 * 60 * 1000) => {
  return {
    id: `exam_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    startTime: Date.now(),
    duration,
    config,
    violations: [],
    answers: new Map(),
    strikeCount: 0,
    submitted: false,
  };
};