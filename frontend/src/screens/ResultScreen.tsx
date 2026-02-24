import React from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SCREEN_NAMES } from '../constants/config';
import type { RootStackParamList } from '../navigation/AppNavigator';

type ResultScreenRouteProp = RouteProp<RootStackParamList, 'Result'>;
type ResultScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Result'>;

export default function ResultScreen() {
  const navigation = useNavigation<ResultScreenNavigationProp>();
  const route = useRoute<ResultScreenRouteProp>();
  const { result } = route.params;

  const getScoreColor = (score: number) => {
    if (score >= 8) return '#34C759';
    if (score >= 6) return '#FF9500';
    return '#FF3B30';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>评估结果</Text>

        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>综合评分</Text>
          <Text style={[styles.scoreValue, { color: getScoreColor(result.score) }]}>
            {result.score}/10
          </Text>
        </View>

        <View style={styles.anglesContainer}>
          <Text style={styles.sectionTitle}>角度数据</Text>
          <View style={styles.angleItem}>
            <Text style={styles.angleLabel}>头部前倾角</Text>
            <Text style={styles.angleValue}>{result.angles?.neck_angle || 0}°</Text>
          </View>
          <View style={styles.angleItem}>
            <Text style={styles.angleLabel}>肩部水平角</Text>
            <Text style={styles.angleValue}>{result.angles?.shoulder_level_angle || 0}°</Text>
          </View>
          <View style={styles.angleItem}>
            <Text style={styles.angleLabel}>脊柱曲度</Text>
            <Text style={styles.angleValue}>{result.angles?.spine_curvature || 0}°</Text>
          </View>
          <View style={styles.angleItem}>
            <Text style={styles.angleLabel}>骨盆倾斜</Text>
            <Text style={styles.angleValue}>{result.angles?.pelvic_tilt || 0}°</Text>
          </View>
        </View>

        {result.issues && result.issues.length > 0 && (
          <View style={styles.issuesContainer}>
            <Text style={styles.sectionTitle}>发现的问题</Text>
            {result.issues.map((issue: any, index: number) => (
              <View key={index} style={styles.issueItem}>
                <View style={[styles.issueBadge, { backgroundColor: issue.severity === 'high' ? '#FF3B30' : issue.severity === 'medium' ? '#FF9500' : '#34C759' }]}>
                  <Text style={styles.issueBadgeText}>{issue.severity}</Text>
                </View>
                <Text style={styles.issueText}>{issue.description}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.suggestionContainer}>
          <Text style={styles.sectionTitle}>改善建议</Text>
          <Text style={styles.suggestionText}>{result.suggestion || '暂无建议'}</Text>
        </View>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate(SCREEN_NAMES.HOME)}
        >
          <Text style={styles.backButtonText}>返回首页</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  scoreLabel: {
    fontSize: 16,
    color: '#666',
  },
  scoreValue: {
    fontSize: 56,
    fontWeight: 'bold',
  },
  anglesContainer: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  angleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  angleLabel: {
    fontSize: 14,
    color: '#666',
  },
  angleValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  issuesContainer: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  issueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  issueBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  issueBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  issueText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  suggestionContainer: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  suggestionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
