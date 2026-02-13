import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCallback } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { RootStackParamList } from "../navigation-types";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface NavigationItem {
  id: string;
  title: string;
  category: "auth" | "home";
  screen: string;
  params?: Record<string, any>;
}

const navigationItems: NavigationItem[] = [
  // Auth Screens
  { id: "auth-login", title: "Login", category: "auth", screen: "login" },
  { id: "auth-signup", title: "Signup", category: "auth", screen: "signup" },
  // Home Screens
  { id: "home-home", title: "Home Tab", category: "home", screen: "tabs", params: { screen: "home" } },
  { id: "home-detail", title: "Detail", category: "home", screen: "detail", params: { pastorId: 1 } },
  { id: "home-talk", title: "Talk", category: "home", screen: "talk", params: { pastorId: 1 } },
];

export default function DebugScreen() {
  const navigation = useNavigation<NavigationProp>();

  const handleNavigate = useCallback(
    (item: NavigationItem) => {
      const params: any = item.params || undefined;
      if (item.category === "auth") {
        navigation.navigate("auth", { screen: item.screen as any, params });
      } else if (item.category === "home") {
        navigation.navigate("home", { screen: item.screen as any, params });
      }
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: NavigationItem }) => (
      <Pressable
        style={({ pressed }) => [
          styles.button,
          styles[item.category],
          pressed && styles.pressed,
        ]}
        onPress={() => handleNavigate(item)}
      >
        <Text style={styles.category}>{item.category.toUpperCase()}</Text>
        <Text style={styles.title}>{item.title}</Text>
      </Pressable>
    ),
    [handleNavigate]
  );

  const keyExtractor = useCallback((item: NavigationItem) => item.id, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={navigationItems}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  auth: {
    borderLeftWidth: 4,
    borderLeftColor: "#007AFF",
  },
  home: {
    borderLeftWidth: 4,
    borderLeftColor: "#34C759",
  },
  category: {
    fontSize: 10,
    fontWeight: "600",
    color: "#8E8E93",
    marginRight: 12,
    width: 50,
  },
  title: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
  },
});
