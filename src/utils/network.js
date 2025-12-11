import NetInfo from "@react-native-community/netinfo";

export const listenNetwork = (callback) => NetInfo.addEventListener(callback);

export const checkOnline = async () => {
  const state = await NetInfo.fetch();
  return Boolean(state.isConnected && state.isInternetReachable);
};
