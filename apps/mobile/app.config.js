module.exports = ({ config }) => {
  if (process.env.EXPO_PUBLIC_MARINA_BUILD_VARIANT !== 'marina-final-qa') return config;

  const appId = 'kg.go.ms.staff.finalqa';
  return {
    ...config,
    name: 'MARINA SMART Final QA',
    scheme: 'marinastafffinalqa',
    android: { ...config.android, package: appId },
    ios: { ...config.ios, bundleIdentifier: appId },
  };
};
