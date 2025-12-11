import React, { useMemo } from "react";
import { StyleSheet, View, ScrollView, Dimensions, useWindowDimensions } from "react-native";
import { Appbar, Avatar, Button, Chip, Divider, Text, useTheme, ProgressBar, Card } from "react-native-paper";
import { ScreenContainer } from "../components/ScreenContainer";
import { useWarehouses } from "../hooks/useWarehouses";
import { useRooms } from "../hooks/useRooms";
import { useShelves } from "../hooks/useShelves";
import { useLocalItems } from "../hooks/useLocalItems";
import { useNavigation } from "@react-navigation/native";
import { PieChart, BarChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get("window").width;

export const DashboardScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { warehouses } = useWarehouses();
  const { rooms } = useRooms();
  const { shelves } = useShelves();
  const { items } = useLocalItems();

  // Analytics
  const expiringSoon = useMemo(() => items.filter(i => {
    if (!i.expiry_date) return false;
    const d = new Date(i.expiry_date);
    return !isNaN(d) && (d - Date.now())/(1000*60*60*24) <= 14;
  }), [items]);
  const criticals = useMemo(() => items.filter(i => (i.status||"").toLowerCase().includes("critical")), [items]);
  const shortages = useMemo(() => items.filter(i => (i.quantity||0) < 5), [items]);
  const itemsByWarehouse = useMemo(() => {
    const map = {};
    items.forEach(i => {
      map[i.warehouse_id] = (map[i.warehouse_id]||0)+1;
    });
    return map;
  }, [items]);

  // Pie chart data: status breakdown
  const statusCounts = useMemo(() => {
    const map = {};
    items.forEach(i => {
      const status = (i.status || "unknown").toLowerCase();
      map[status] = (map[status] || 0) + 1;
    });
    return Object.entries(map).map(([k, v], idx) => ({
      name: k,
      population: v,
      color: ["#0F62FE", "#FFB300", "#E57373", "#64B5F6", "#A3E635"][idx % 5],
      legendFontColor: "#333",
      legendFontSize: 14
    }));
  }, [items]);

  // Bar chart data: top 5 warehouses by item count
  const topWarehouses = useMemo(() => {
    return [...warehouses]
      .map(w => ({ ...w, itemCount: itemsByWarehouse[w.id] || 0 }))
      .sort((a, b) => b.itemCount - a.itemCount)
      .slice(0, 5);
  }, [warehouses, itemsByWarehouse]);
  const barLabels = useMemo(() => topWarehouses.map(w => w.name), [topWarehouses]);
  const barData = useMemo(() => topWarehouses.map(w => w.itemCount), [topWarehouses]);

  // New responsive stat card grid
  const ResponsiveStatGrid = ({ stats }) => {
    const { width } = useWindowDimensions();
    // Calculate card size for 3 columns with gap
    const cardGap = 12;
    const columns = 3;
    const cardWidth = (width - cardGap * (columns + 1)) / columns;

    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginHorizontal: -cardGap / 2 }}>
        {stats.map((stat, idx) => (
          <View
            key={stat.label}
            style={{
              width: cardWidth,
              margin: cardGap / 2,
              borderRadius: 12,
              backgroundColor: '#F5F5F5',
              elevation: 2,
              alignItems: 'center',
              paddingVertical: 8,
              minWidth: 0,
              maxWidth: '100%'
            }}
          >
            {stat.icon}
            <Text style={{ fontWeight: 'bold', fontSize: 18 }}>{stat.value}</Text>
            <Text style={{ color: '#888', fontSize: 13 }}>{stat.label}</Text>
          </View>
        ))}
      </View>
    );
  };

  const statCards = [
    {
      label: "Warehouses",
      value: warehouses.length,
      icon: <Avatar.Icon icon="warehouse" size={32} style={{ backgroundColor: '#1976D2' }} color="#fff" />
    },
    {
      label: "Rooms",
      value: rooms.length,
      icon: <Avatar.Icon icon="door" size={32} style={{ backgroundColor: '#388E3C' }} color="#fff" />
    },
    {
      label: "Shelves",
      value: shelves.length,
      icon: <Avatar.Icon icon="archive" size={32} style={{ backgroundColor: '#FBC02D' }} color="#fff" />
    },
    {
      label: "Items",
      value: items.length,
      icon: <Avatar.Icon icon="cube-outline" size={32} style={{ backgroundColor: '#0288D1' }} color="#fff" />
    },
    {
      label: "Categories",
      value: 4,
      icon: <Avatar.Icon icon="shape" size={32} style={{ backgroundColor: '#B39DDB' }} color="#fff" />
    },
    {
      label: "Active Users",
      value: 12,
      icon: <Avatar.Icon icon="account-group" size={32} style={{ backgroundColor: '#FF7043' }} color="#fff" />
    }
  ];

  return (
    <ScreenContainer header={<DashboardAppBar />} footer={null}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>

        <Text variant="titleLarge" style={styles.greeting}>System Overview & Analytics</Text>
        <Text variant="bodyMedium" style={styles.subtitle}></Text>

        <View>
          <ResponsiveStatGrid
            stats={[
              ...statCards,
              {
                label: "Criticals",
                value: criticals.length,
                icon: <Avatar.Icon icon="alert-circle" size={32} style={{ backgroundColor: '#E53935' }} color="#fff" />
              },
              {
                label: "Shortages",
                value: shortages.length,
                icon: <Avatar.Icon icon="alert" size={32} style={{ backgroundColor: '#FBC02D' }} color="#fff" />
              },
              {
                label: "Expiring Soon",
                value: expiringSoon.length,
                icon: <Avatar.Icon icon="calendar-clock" size={32} style={{ backgroundColor: '#1976D2' }} color="#fff" />
              }
            ]}
          />
        </View>

        <Divider style={styles.divider} />

        <Text variant="titleMedium" style={{ marginBottom: 4, color: theme.colors.primary, fontWeight: 'bold' }}>Status Breakdown</Text>
        <View style={{ alignItems: 'center', marginBottom: 16 }}>
          <PieChart
            data={statusCounts}
            width={screenWidth - 32}
            height={180}
            chartConfig={{
              color: (opacity = 1) => theme.colors.primary,
              labelColor: () => theme.colors.onPrimary,
              backgroundGradientFrom: theme.colors.primaryContainer,
              backgroundGradientTo: theme.colors.primaryContainer,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="12"
            absolute
          />
        </View>

        <Text variant="titleMedium" style={{ marginBottom: 17, color: theme.colors.primary, fontWeight: 'bold' }}>Items by Warehouse</Text>
        <View style={{ alignItems: 'center', marginBottom: 40 }}>
          <BarChart
            data={{
              labels: barLabels,
              datasets: [{ data: barData }]
            }}
            width={screenWidth - 24}
            height={barLabels.some(l => l.length > 12) ? 550 : 350}
            yAxisLabel=""
            chartConfig={{
              backgroundGradientFrom: '#F5F5F5',
              backgroundGradientTo: '#F5F5F5',
              decimalPlaces: 0,
              color: (opacity = 1) => theme.colors.primary,
              labelColor: () => '#222',
              style: { borderRadius: 12 },
              propsForBackgroundLines: { stroke: '#E0E0E0' }
            }}
            style={{ borderRadius: 12, backgroundColor: '#F5F5F5', paddingBottom: 32 }}
            verticalLabelRotation={barLabels.some(l => l.length > 12) ? 30 : 20}
            fromZero
            showValuesOnTopOfBars
            showBarTops={false}
            withInnerLines={true}
            segments={5}
          />
        </View>


        <Divider style={styles.divider} />

        <Text variant="titleMedium" style={{ marginBottom: 4, color: theme.colors.primary, fontWeight: 'bold' }}>Upcoming Expiries</Text>
        {expiringSoon.length === 0 ? (
          <Text variant="bodyMedium" style={styles.muted}>No items expiring soon.</Text>
        ) : (
          expiringSoon.slice(0, 3).map((item, idx) => (
            <View key={item.id} style={[styles.expiryRow, idx > 0 && { marginTop: 12 }] }>
              <Avatar.Text size={40} label={item.name?.[0]||"?"} style={{ backgroundColor: theme.colors.primary }} />
              <View style={styles.expiryContent}>
                <Text variant="titleSmall" style={{ fontWeight: 'bold', color: theme.colors.primary }}>{item.name}</Text>
                <Text variant="bodySmall" style={{ color: theme.colors.primary }}>
                  Expires in {Math.ceil((new Date(item.expiry_date)-Date.now())/(1000*60*60*24))} days
                </Text>
              </View>
            </View>
          ))
        )}

        <Divider style={styles.divider} />

        <Text variant="titleMedium" style={{ marginBottom: 8 }}>Warehouse Map Overview</Text>
        <Text variant="bodyMedium" style={styles.muted}>
          {warehouses.filter(w => Number(w.latitude) && Number(w.longitude)).length} warehouses with map pins
        </Text>
        <Button mode="text" onPress={() => navigation.navigate("WarehouseMap")}>Open map</Button>
      </ScrollView>
    </ScreenContainer>
  );
};

const DashboardAppBar = () => {
  const navigation = useNavigation();
  return (
    <Appbar.Header mode="small" style={{ justifyContent: 'flex-start' }}>
      <Appbar.Content
        title="Factory Inventory"
        subtitle="Overview"
        titleStyle={{ fontSize: 18, textAlign: 'left', fontWeight: 'bold' }}
        subtitleStyle={{ fontSize: 12, textAlign: 'left' }}
        style={{ alignItems: 'flex-start' }}
      />
      <Appbar.Action icon="bell-outline" onPress={() => navigation.navigate("Alerts") } />
      <Appbar.Action icon="account-circle" onPress={() => navigation.navigate("Settings") } />
    </Appbar.Header>
  );
};

const styles = StyleSheet.create({
  greeting: {
    marginTop: 4,
    marginBottom: 2,
    fontWeight: 'bold',
    color: '#1976D2',
    textAlign: 'center'
  },
  subtitle: {
    marginBottom: 8,
    textAlign: 'center',
    color: '#888'
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8
  },
  statCard: {
    flex: 1,
    marginHorizontal: 6,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    elevation: 2,
    minWidth: 0,
    maxWidth: '100%'
  },
  statCardContent: {
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 0
  },
  statLabel: {
    marginTop: 2,
    color: '#555',
    fontWeight: 'bold',
    fontSize: 12
  },
  statValue: {
    marginTop: 2,
    fontWeight: 'bold',
    color: '#222'
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  divider: {
    marginVertical: 10
  },
  expiryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 2
  },
  expiryContent: {
    flex: 1
  },

  muted: {
    color: '#888'
  },

  statGridRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 12,
    width: '100%',
    minWidth: 0,
    maxWidth: '100%',
    paddingLeft: 20,
    paddingRight: 20
  },
});

export default DashboardScreen;
