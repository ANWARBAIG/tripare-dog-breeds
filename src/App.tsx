import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { ErrorBoundary } from './components/ErrorBoundary';
import { RootNavigator } from './navigation/RootNavigator';
import { createAppStore } from './store';
import { useTheme } from './theme/useTheme';

const store = createAppStore();

export function App() {
  const { isDark } = useTheme();

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ErrorBoundary>
        <Provider store={store}>
          <RootNavigator />
        </Provider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
