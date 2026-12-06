import { useNetInfo, type NetInfoState } from '@react-native-community/netinfo';

// isInternetReachable is null while NetInfo is still probing; treat that as online.
export function isOnline(
  state: Pick<NetInfoState, 'isConnected' | 'isInternetReachable'>,
) {
  return state.isConnected !== false && state.isInternetReachable !== false;
}

export function useIsOnline(): boolean {
  return isOnline(useNetInfo());
}
