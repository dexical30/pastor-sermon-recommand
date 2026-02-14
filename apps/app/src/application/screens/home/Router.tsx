import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import AISearchScreen from "./AISearchScreen";
import HomeScreen from "./HomeScreen";
import MyScreen from "./MyScreen";
import { HomeTabParamList } from "./navigation-types";

const Tab = createBottomTabNavigator<HomeTabParamList>();

export default function HomeRouter() {
  return (
    <Tab.Navigator
      initialRouteName="home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#ffffff",
        tabBarInactiveTintColor: "#1f2937",
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: "#d1d5db",
          backgroundColor: "#ffffff",
          paddingTop: 6,
          paddingBottom: 10,
          height: 68,
        },
        tabBarItemStyle: {
          borderRadius: 12,
          marginHorizontal: 6,
          marginVertical: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "700",
        },
        tabBarActiveBackgroundColor: "#4f46e5",
        tabBarInactiveBackgroundColor: "#e5e7eb",
      }}
    >
      <Tab.Screen
        name="home"
        component={HomeScreen}
        options={{ title: "홈" }}
      />
      <Tab.Screen
        name="aiSearch"
        component={AISearchScreen}
        options={{ title: "AI서치" }}
      />
      <Tab.Screen name="my" component={MyScreen} options={{ title: "마이" }} />
    </Tab.Navigator>
  );
}
