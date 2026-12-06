import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { BreedDetailScreen } from '../features/breedDetail/BreedDetailScreen';
import { BreedListScreen } from '../features/breedList/BreedListScreen';
import { useBackgroundSync } from '../sync/useBackgroundSync';
import { useTheme } from '../theme/useTheme';
import type { RootStackParamList, ScreenProps } from './routes';

const Stack = createNativeStackNavigator<RootStackParamList>();

function BreedListRoute(props: ScreenProps<'BreedList'>) {
  return (
    <ErrorBoundary title="Couldn't show the breed list">
      <BreedListScreen {...props} />
    </ErrorBoundary>
  );
}

function BreedDetailRoute(props: ScreenProps<'BreedDetail'>) {
  return (
    <ErrorBoundary title="Couldn't show this breed">
      <BreedDetailScreen {...props} />
    </ErrorBoundary>
  );
}

export function RootNavigator() {
  const { isDark } = useTheme();
  useBackgroundSync();

  return (
    <NavigationContainer theme={isDark ? DarkTheme : DefaultTheme}>
      <Stack.Navigator>
        <Stack.Screen
          name="BreedList"
          component={BreedListRoute}
          options={{ title: 'Dog Breeds' }}
        />
        <Stack.Screen
          name="BreedDetail"
          component={BreedDetailRoute}
          options={({ route }) => ({
            title: route.params.name,
            headerBackTitle: 'Breeds',
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
